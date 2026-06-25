import unittest
import sys
import os

# Add directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from main import (
    levenshtein_distance, calculate_similarity, extract_domain, ScannerEngine
)

class TestScanners(unittest.TestCase):
    def test_levenshtein_distance(self):
        self.assertEqual(levenshtein_distance("kitten", "sitting"), 3)
        self.assertEqual(levenshtein_distance("flipkart", "flipkart"), 0)
        self.assertEqual(levenshtein_distance("flipkarrt", "flipkart"), 1)

    def test_calculate_similarity(self):
        self.assertGreater(calculate_similarity("flipkarrt", "flipkart"), 85)
        self.assertLess(calculate_similarity("google", "microsoft"), 40)

    def test_extract_domain(self):
        self.assertEqual(extract_domain("https://www.google.com/search?q=123"), "google.com")
        self.assertEqual(extract_domain("http://flipkart-sale-11rs.xyz/index.html"), "flipkart-sale-11rs.xyz")
        self.assertEqual(extract_domain("amaz0n-reward.net"), "amaz0n-reward.net")

    def test_brand_impersonation_detection(self):
        brand_res = ScannerEngine.run_scan_analysis("flipkarrt-sale.com")
        self.assertTrue(brand_res["brand"]["detected"])
        self.assertEqual(brand_res["brand"]["brand"], "Flipkart")
        
        brand_res_google = ScannerEngine.run_scan_analysis("google.com")
        self.assertFalse(brand_res_google["brand"]["detected"])

    def test_full_scan_dangerous(self):
        res = ScannerEngine.run_scan_analysis("https://flipkart-sale-11rs.xyz")
        self.assertGreater(res["risk_score"], 70)
        self.assertEqual(res["status"], "dangerous")
        self.assertEqual(res["threat_type"], "phishing")
        brand_warning_found = any("Flipkart" in reason for reason in res["reasons"])
        self.assertTrue(brand_warning_found)

    def test_full_scan_safe(self):
        res = ScannerEngine.run_scan_analysis("https://google.com")
        self.assertLessEqual(res["risk_score"], 30)
        self.assertEqual(res["status"], "safe")
        self.assertEqual(res["threat_type"], "none")

if __name__ == "__main__":
    unittest.main()
