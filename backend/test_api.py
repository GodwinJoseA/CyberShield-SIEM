import unittest
from app.main import app


class TestCyberShieldRoutes(unittest.TestCase):
    def test_app_title(self):
        self.assertEqual(app.title, "CyberShield SIEM")

    def test_health_route(self):
        # Verify health route exists in router
        routes = []
        for r in app.router.routes:
            if hasattr(r, "path"):
                routes.append(r.path)
            elif hasattr(r, "routes"):
                for sub in r.routes:
                    if hasattr(sub, "path"):
                        routes.append(sub.path)

        self.assertIn("/health", routes)
        self.assertIn("/api/health", routes)


if __name__ == "__main__":
    unittest.main()
