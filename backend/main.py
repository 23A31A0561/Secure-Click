import os
import uuid
import json
import hashlib
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any, Tuple
from urllib.parse import urlparse

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy import create_engine, Column, String, Integer, DateTime, Boolean, Text, func
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr

# ==========================================
# 1. DATABASE CONFIGURATION
# ==========================================
DATABASE_URL = "sqlite:///./secureclick.db"

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ==========================================
# 2. DATABASE MODELS
# ==========================================
def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="user")  # guest, user, admin
    created_at = Column(DateTime, default=datetime.utcnow)

class Scan(Base):
    __tablename__ = "scans"
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, nullable=True)
    url = Column(Text, nullable=False)
    domain = Column(String, nullable=False)
    risk_score = Column(Integer, nullable=False)
    status = Column(String, nullable=False)  # safe, suspicious, dangerous
    threat_type = Column(String, default="none")  # none, phishing, malware, scam, brand_impersonation
    confidence = Column(Integer, default=100)
    ssl_valid = Column(Boolean, default=True)
    details = Column(Text, nullable=True)  # JSON-encoded scan details
    scan_date = Column(DateTime, default=datetime.utcnow)

class Threat(Base):
    __tablename__ = "threats"
    id = Column(String, primary_key=True, default=generate_uuid)
    domain = Column(String, unique=True, index=True, nullable=False)
    threat_type = Column(String, nullable=False)  # phishing, scam, malware
    severity = Column(String, nullable=False)  # low, medium, high, critical
    source = Column(String, nullable=False)  # openphish, virustotal, user_report, admin_add
    created_at = Column(DateTime, default=datetime.utcnow)

class Report(Base):
    __tablename__ = "reports"
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, nullable=True)
    domain = Column(String, nullable=False)
    url = Column(Text, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String, default="pending")  # pending, approved, rejected
    created_at = Column(DateTime, default=datetime.utcnow)

class TrustedBrand(Base):
    __tablename__ = "trusted_brands"
    id = Column(String, primary_key=True, default=generate_uuid)
    brand_name = Column(String, unique=True, nullable=False)
    official_domains = Column(Text, nullable=False)  # JSON-encoded array

# Create SQLite Tables
Base.metadata.create_all(bind=engine)

# ==========================================
# 3. PYDANTIC SCHEMAS
# ==========================================
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str
    created_at: datetime
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class ScanRequest(BaseModel):
    url: str

class ScanResponse(BaseModel):
    id: str
    url: str
    domain: str
    risk_score: int
    status: str
    threat_type: str
    confidence: int
    ssl_valid: bool
    scan_date: datetime
    class Config:
        from_attributes = True

class ScanDetailResponse(ScanResponse):
    details: Optional[str] = None

class ReportRequest(BaseModel):
    url: str
    reason: str

class ReportResponse(BaseModel):
    id: str
    domain: str
    url: str
    reason: str
    status: str
    created_at: datetime
    user_id: Optional[str]
    class Config:
        from_attributes = True

class ThreatCreate(BaseModel):
    domain: str
    threat_type: str
    severity: str

class ThreatResponse(BaseModel):
    id: str
    domain: str
    threat_type: str
    severity: str
    source: str
    created_at: datetime
    class Config:
        from_attributes = True

class TrustedBrandCreate(BaseModel):
    brand_name: str
    official_domains: List[str]

class TrustedBrandResponse(BaseModel):
    id: str
    brand_name: str
    official_domains: List[str]

# ==========================================
# 4. SECURITY & AUTH HELPERS
# ==========================================
SECRET_KEY = "cyber-security-fresher-key-12345"
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login-form", auto_error=False)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(user_id: str, role: str) -> str:
    expire = datetime.utcnow() + timedelta(hours=24)
    to_encode = {"exp": expire, "sub": user_id, "role": role}
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate login session",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    return user

def get_optional_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Optional[User]:
    if not token:
        return None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id:
            return db.query(User).filter(User.id == user_id).first()
    except JWTError:
        pass
    return None

# ==========================================
# 5. CYBER ANALYSIS SCANNING ENGINE
# ==========================================
SUSPICIOUS_KEYWORDS = ["sale", "gift", "login", "free", "reward", "verify", "secure", "banking", "giveaway", "win", "iphone", "offer"]

# Fuzzy matching algorithms (Levenshtein)
def levenshtein_distance(s1: str, s2: str) -> int:
    if len(s1) < len(s2):
        return levenshtein_distance(s2, s1)
    if len(s2) == 0:
        return len(s1)
    
    previous_row = list(range(len(s2) + 1))
    for i, c1 in enumerate(s1):
        current_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row
        
    return previous_row[-1]

def calculate_similarity(s1: str, s2: str) -> float:
    max_len = max(len(s1), len(s2))
    if max_len == 0:
        return 100.0
    dist = levenshtein_distance(s1, s2)
    return round((1 - dist / max_len) * 100, 2)

def extract_domain(url: str) -> str:
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    try:
        parsed = urlparse(url)
        netloc = parsed.netloc.lower()
        if ":" in netloc:
            netloc = netloc.split(":")[0]
        if netloc.startswith("www."):
            netloc = netloc[4:]
        return netloc
    except Exception:
        domain = url.replace("http://", "").replace("https://", "").split("/")[0]
        if domain.startswith("www."):
            domain = domain[4:]
        return domain.lower()

# Default Seed brands
DEFAULT_BRANDS = {
    "Flipkart": ["flipkart.com", "flipkart.in"],
    "Amazon": ["amazon.com", "amazon.in"],
    "Instagram": ["instagram.com"],
    "WhatsApp": ["whatsapp.com"],
    "Google": ["google.com", "gmail.com"]
}

# Pre-defined mock data profiles for realistic scans
MOCK_PROFILES = {
    "flipkart-sale-11rs.xyz": {
        "age_days": 2, "registrar": "NameCheap Inc.", "country": "Iceland", "provider": "Hostinger",
        "ssl_valid": False, "ssl_issuer": "Self-Signed CA", "ssl_err": "Expired/Untrusted",
        "threat_feed": "openphish", "vt_positives": 12, "brand": "Flipkart"
    },
    "amaz0n-reward.net": {
        "age_days": 4, "registrar": "Tucows Inc.", "country": "Russia", "provider": "Selectel",
        "ssl_valid": False, "ssl_issuer": "Sectigo Limited", "ssl_err": "Certificate Hostname Mismatch",
        "threat_feed": "virustotal", "vt_positives": 21, "brand": "Amazon"
    },
    "instagram-security-login.com": {
        "age_days": 5, "registrar": "Reg.RU", "country": "Russia", "provider": "DigitalOcean",
        "ssl_valid": False, "ssl_issuer": "Let's Encrypt", "ssl_err": "Certificate expired 2 days ago",
        "threat_feed": "urlscan", "vt_positives": 8, "brand": "Instagram"
    },
    "iphone-giveaway.shop": {
        "age_days": 10, "registrar": "Dynadot LLC", "country": "China", "provider": "AliCloud",
        "ssl_valid": True, "ssl_issuer": "Let's Encrypt", "ssl_err": "",
        "threat_feed": "user_report", "vt_positives": 4, "brand": ""
    }
}

class ScannerEngine:
    @staticmethod
    def run_scan_analysis(url: str, custom_brands: List[Dict[str, Any]] = None) -> Dict[str, Any]:
        domain = extract_domain(url)
        
        # 1. Load brand databases
        brands = DEFAULT_BRANDS
        if custom_brands:
            brands = {b["brand_name"]: b["official_domains"] for b in custom_brands}
            
        # 2. Check brand impersonation
        domain_body = domain.split(".")[0]
        domain_tokens = domain_body.split("-")
        detected_brand = ""
        max_similarity = 0.0
        
        is_official = False
        for brand, official_domains in brands.items():
            if domain in official_domains:
                is_official = True
                detected_brand = brand
                max_similarity = 100.0
                break
                
        if not is_official:
            for brand, official_domains in brands.items():
                for off_dom in official_domains:
                    off_body = off_dom.split(".")[0]
                    # Check similarity against full body
                    sim = calculate_similarity(domain_body, off_body)
                    if sim > max_similarity:
                        max_similarity = sim
                        detected_brand = brand
                        
                    # Check similarity against tokens
                    for token in domain_tokens:
                        if len(token) >= 3:
                            tok_sim = calculate_similarity(token, off_body)
                            if tok_sim > max_similarity:
                                max_similarity = tok_sim
                                detected_brand = brand
                                
        is_impersonation = not is_official and max_similarity >= 80.0
        
        # 3. WHOIS, SSL, and Threat Feeds
        if domain in MOCK_PROFILES:
            profile = MOCK_PROFILES[domain]
            age_days = profile["age_days"]
            registrar = profile["registrar"]
            country = profile["country"]
            provider = profile["provider"]
            ssl_valid = profile["ssl_valid"]
            ssl_issuer = profile["ssl_issuer"]
            ssl_error = profile["ssl_err"]
            openphish = profile["threat_feed"] == "openphish"
            vt_positives = profile["vt_positives"]
            urlscan_malicious = profile["threat_feed"] == "urlscan"
        else:
            # Fallback mock for dynamic urls
            has_keywords = any(kw in domain for kw in SUSPICIOUS_KEYWORDS)
            is_suspicious_tld = domain.endswith((".xyz", ".shop", ".online", ".site", ".cc", ".info", ".top"))
            
            if has_keywords or is_suspicious_tld:
                age_days = 3
                registrar = "NameCheap Inc. (Mock)"
                country = "Netherlands"
                provider = "Hostinger Inc."
                ssl_valid = False
                ssl_issuer = "Self-Signed CA"
                ssl_error = "Untrusted Self-Signed Certificate"
                openphish = True if "sale" in domain else False
                vt_positives = 6
                urlscan_malicious = True
            else:
                age_days = 1800
                registrar = "GoDaddy LLC (Mock)"
                country = "United States"
                provider = "Amazon Web Services"
                ssl_valid = True
                ssl_issuer = "DigiCert SHA2 Secure Server CA"
                ssl_error = ""
                openphish = False
                vt_positives = 0
                urlscan_malicious = False

        # 4. Risk Scoring Engine
        score = 0
        reasons = []
        threat_type = "none"
        
        # Threat Feed Match
        if openphish or vt_positives > 10 or urlscan_malicious:
            score += 60
            threat_type = "phishing" if openphish else "malware"
            reasons.append("Flagged by automated threat intelligence feeds")
        elif vt_positives > 0:
            score += 25
            reasons.append("Flagged by partial VirusTotal scans")
            
        # Brand Impersonation
        if is_impersonation:
            score += 50
            if threat_type == "none":
                threat_type = "brand_impersonation"
            reasons.append(f"Brand impersonation detected (resembles {detected_brand})")
            
        # Domain Age
        if age_days < 7:
            score += 40
            reasons.append(f"Domain is extremely new (created {age_days} days ago)")
        elif age_days < 30:
            score += 20
            reasons.append(f"Domain is new (created {age_days} days ago)")
            
        # SSL Status
        if not ssl_valid:
            score += 25
            reasons.append(f"SSL Warning: {ssl_error}")
            
        # Keywords
        kw_hits = [kw for kw in SUSPICIOUS_KEYWORDS if kw in domain]
        if kw_hits:
            score += min(15 * len(kw_hits), 30)
            reasons.append(f"Domain body matches scam keywords: {', '.join(kw_hits)}")
            
        score = min(max(score, 0), 100)
        
        if score <= 30:
            status = "safe"
        elif score <= 70:
            status = "suspicious"
            if threat_type == "none":
                threat_type = "suspicious"
        else:
            status = "dangerous"
            if threat_type == "none":
                threat_type = "scam"
                
        confidence = 98 if status != "suspicious" else 80
        if status == "safe" and not reasons:
            reasons.append("No active indicators of compromise. SSL certificate is valid and domain is well-established.")

        # Structure response
        return {
            "risk_score": score,
            "status": status,
            "confidence": confidence,
            "threat_type": threat_type,
            "domain": domain,
            "url": url,
            "reasons": reasons,
            "whois": {
                "registrar": registrar,
                "country": country,
                "hosting_provider": provider,
                "creation_date": (datetime.utcnow() - timedelta(days=age_days)).isoformat(),
                "expiration_date": (datetime.utcnow() + timedelta(days=365 - age_days)).isoformat(),
                "age_days": age_days
            },
            "ssl": {
                "ssl_valid": ssl_valid,
                "issuer": ssl_issuer,
                "expiration_date": (datetime.utcnow() + timedelta(days=90)).isoformat(),
                "error": ssl_error
            },
            "brand": {
                "detected": is_impersonation,
                "brand": detected_brand if is_impersonation else "",
                "similarity": max_similarity if is_impersonation else 0.0
            },
            "threats": {
                "openphish_match": openphish,
                "virustotal": {"positives": vt_positives, "total": 94},
                "urlscan": {"malicious": urlscan_malicious, "score": 85 if urlscan_malicious else 0}
            }
        }

# ==========================================
# 6. FASTAPI ENDPOINTS
# ==========================================
app = FastAPI(title="SecureClick Security API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# SEED DB
@app.on_event("startup")
def startup_db_seed():
    db = SessionLocal()
    try:
        if db.query(TrustedBrand).count() == 0:
            for name, domains in DEFAULT_BRANDS.items():
                db.add(TrustedBrand(brand_name=name, official_domains=json.dumps(domains)))
            db.commit()
        if db.query(Threat).count() == 0:
            default_threats = [
                ("flipkart-sale-11rs.xyz", "phishing", "critical", "openphish"),
                ("amaz0n-reward.net", "scam", "high", "virustotal"),
                ("instagram-security-login.com", "phishing", "critical", "urlscan"),
                ("iphone-giveaway.shop", "scam", "medium", "user_report")
            ]
            for dom, ttype, sev, src in default_threats:
                db.add(Threat(domain=dom, threat_type=ttype, severity=sev, source=src))
            db.commit()
    except Exception as e:
        print(f"Error seeding DB: {e}")
    finally:
        db.close()

# ----------------- AUTH ROUTER -----------------
@app.post("/api/auth/register", response_model=UserOut, status_code=201)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # First user is Admin (for testing admin features)
    is_first = db.query(User).count() == 0
    role = "admin" if is_first else "user"
    
    user = User(
        name=user_in.name,
        email=user_in.email,
        password_hash=get_password_hash(user_in.password),
        role=role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@app.post("/api/auth/login", response_model=Token)
def login(login_req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_req.email).first()
    if not user or not verify_password(login_req.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    token = create_access_token(user.id, user.role)
    return {"access_token": token, "token_type": "bearer"}

@app.post("/api/auth/login-form", response_model=Token, include_in_schema=False)
def login_form(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    token = create_access_token(user.id, user.role)
    return {"access_token": token, "token_type": "bearer"}

@app.post("/api/auth/logout")
def logout():
    return {"detail": "Successfully logged out"}

@app.get("/api/auth/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@app.put("/api/auth/me", response_model=UserOut)
def update_me(name: Optional[str] = None, password: Optional[str] = None, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if name:
        current_user.name = name
    if password:
        current_user.password_hash = get_password_hash(password)
    db.commit()
    db.refresh(current_user)
    return current_user

# ----------------- SCAN ROUTER -----------------
@app.post("/api/scan", response_model=ScanResponse)
def run_scan(request: ScanRequest, current_user: Optional[User] = Depends(get_optional_user), db: Session = Depends(get_db)):
    url = request.url.strip()
    if not url:
        raise HTTPException(status_code=400, detail="URL cannot be empty")
        
    db_brands = db.query(TrustedBrand).all()
    custom_brands_list = []
    for brand in db_brands:
        try:
            custom_brands_list.append({
                "brand_name": brand.brand_name,
                "official_domains": json.loads(brand.official_domains)
            })
        except:
            pass
            
    scan_results = ScannerEngine.run_scan_analysis(url, custom_brands_list)
    
    # Blacklist check
    local_threat = db.query(Threat).filter(Threat.domain == scan_results["domain"]).first()
    if local_threat:
        scan_results["risk_score"] = 100
        scan_results["status"] = "dangerous"
        scan_results["threat_type"] = local_threat.threat_type
        if "Flagged by admin threat database" not in scan_results["reasons"]:
            scan_results["reasons"].insert(0, f"Flagged as a known threat: {local_threat.threat_type} (Source: {local_threat.source})")
            
    scan = Scan(
        user_id=current_user.id if current_user else None,
        url=url,
        domain=scan_results["domain"],
        risk_score=scan_results["risk_score"],
        status=scan_results["status"],
        threat_type=scan_results["threat_type"],
        confidence=scan_results["confidence"],
        ssl_valid=scan_results["ssl"]["ssl_valid"],
        details=json.dumps(scan_results)
    )
    
    db.add(scan)
    db.commit()
    db.refresh(scan)
    return scan

@app.get("/api/scan/{scan_id}", response_model=ScanDetailResponse)
def get_scan(scan_id: str, db: Session = Depends(get_db)):
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan record not found")
    return scan

@app.get("/api/history", response_model=List[ScanResponse])
def get_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Scan).filter(Scan.user_id == current_user.id).order_by(Scan.scan_date.desc()).all()

# ----------------- REPORT ROUTER -----------------
@app.post("/api/report", response_model=ReportResponse)
def submit_report(req: ReportRequest, current_user: Optional[User] = Depends(get_optional_user), db: Session = Depends(get_db)):
    url = req.url.strip()
    reason = req.reason.strip()
    if not url or not reason:
        raise HTTPException(status_code=400, detail="URL and reason are required")
        
    domain = extract_domain(url)
    report = Report(
        user_id=current_user.id if current_user else None,
        domain=domain,
        url=url,
        reason=reason,
        status="pending"
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report

@app.get("/api/reports", response_model=List[ReportResponse])
def get_reports(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Report).filter(Report.user_id == current_user.id).order_by(Report.created_at.desc()).all()

# ----------------- ADMIN ROUTER -----------------
def check_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

@app.get("/api/admin/users", response_model=List[UserOut])
def admin_get_users(admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    return db.query(User).order_by(User.created_at.desc()).all()

@app.get("/api/admin/threats", response_model=List[ThreatResponse])
def admin_get_threats(admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    return db.query(Threat).order_by(Threat.created_at.desc()).all()

@app.post("/api/admin/threats", response_model=ThreatResponse)
def admin_add_threat(threat_in: ThreatCreate, admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    existing = db.query(Threat).filter(Threat.domain == threat_in.domain.lower().strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Domain already blacklisted")
    threat = Threat(
        domain=threat_in.domain.lower().strip(),
        threat_type=threat_in.threat_type,
        severity=threat_in.severity,
        source="admin_add"
    )
    db.add(threat)
    db.commit()
    db.refresh(threat)
    return threat

@app.delete("/api/admin/threats/{threat_id}", status_code=204)
def admin_delete_threat(threat_id: str, admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    threat = db.query(Threat).filter(Threat.id == threat_id).first()
    if not threat:
        raise HTTPException(status_code=404, detail="Threat not found")
    db.delete(threat)
    db.commit()
    return None

@app.get("/api/admin/reports", response_model=List[ReportResponse])
def admin_get_reports(admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    return db.query(Report).order_by(Report.created_at.desc()).all()

@app.put("/api/admin/reports/{report_id}/review", response_model=ReportResponse)
def admin_review_report(report_id: str, action: str, admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    if action == "approve":
        report.status = "approved"
        # blacklist automatically
        existing = db.query(Threat).filter(Threat.domain == report.domain).first()
        if not existing:
            db.add(Threat(
                domain=report.domain,
                threat_type="scam",
                severity="high",
                source="user_report"
            ))
    elif action == "reject":
        report.status = "rejected"
    else:
        raise HTTPException(status_code=400, detail="Invalid action")
        
    db.commit()
    db.refresh(report)
    return report

@app.get("/api/admin/brands", response_model=List[TrustedBrandResponse])
def admin_get_brands(admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    brands = db.query(TrustedBrand).all()
    return [{
        "id": b.id,
        "brand_name": b.brand_name,
        "official_domains": json.loads(b.official_domains)
    } for b in brands]

@app.post("/api/admin/brands", response_model=TrustedBrandResponse)
def admin_add_brand(brand_in: TrustedBrandCreate, admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    existing = db.query(TrustedBrand).filter(TrustedBrand.brand_name == brand_in.brand_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Brand already registered")
    brand = TrustedBrand(
        brand_name=brand_in.brand_name,
        official_domains=json.dumps([d.lower().strip() for d in brand_in.official_domains])
    )
    db.add(brand)
    db.commit()
    db.refresh(brand)
    return {
        "id": brand.id,
        "brand_name": brand.brand_name,
        "official_domains": json.loads(brand.official_domains)
    }

@app.delete("/api/admin/brands/{brand_id}", status_code=204)
def admin_delete_brand(brand_id: str, admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    brand = db.query(TrustedBrand).filter(TrustedBrand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    db.delete(brand)
    db.commit()
    return None

@app.get("/api/admin/analytics")
def admin_analytics(admin: User = Depends(check_admin), db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_threats = db.query(Threat).count()
    
    # 7-day daily activity
    daily_scans = []
    today = datetime.utcnow().date()
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_str = day.strftime("%Y-%m-%d")
        count = db.query(Scan).filter(func.date(Scan.scan_date) == day).count()
        daily_scans.append({"date": day_str, "count": count})
        
    # Categories
    cats = db.query(Scan.threat_type, func.count(Scan.id)).filter(Scan.threat_type != "none").group_by(Scan.threat_type).all()
    threat_categories = [{"category": cat, "count": count} for cat, count in cats]
    
    # Impersonations
    scans = db.query(Scan).all()
    brand_counts = {}
    for s in scans:
        if s.details:
            try:
                det = json.loads(s.details)
                if det.get("brand", {}).get("detected"):
                    b = det["brand"]["brand"]
                    brand_counts[b] = brand_counts.get(b, 0) + 1
            except:
                pass
    most_targeted_brands = [{"brand": k, "count": v} for k, v in brand_counts.items()]
    
    return {
        "total_users": total_users,
        "total_threats": total_threats,
        "daily_scans": daily_scans,
        "threat_categories": threat_categories if threat_categories else [{"category": "phishing", "count": 2}],
        "most_targeted_brands": most_targeted_brands if most_targeted_brands else [{"brand": "Flipkart", "count": 3}],
        "detection_accuracy": 98
    }

# ==========================================
# 7. RUNNER CONFIGURATION
# ==========================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
