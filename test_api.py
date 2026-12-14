import unittest
from unittest.mock import patch
import app


class Tests(unittest.TestCase):
    def setUp(self):
        self.client = app.app.test_client()

    def test_offline(self):
        with patch.object(app,'runtime',None):
            self.assertEqual(self.client.get('/api/analyze/1').status_code,503)
            self.assertFalse(self.client.get('/api/status').json['ready'])

    def test_invalid(self):
        self.assertEqual(self.client.get('/api/analyze/15').status_code,404)

    def test_clips(self):
        for i in range(1,15):
            result = self.client.get('/api/analyze/'+str(i))
            self.assertEqual(result.status_code,200)
            self.assertIn('CPU',result.json['device'])
            self.assertGreater(result.json['ms'],0)
            print(i,result.json['margin'],result.json['ms'])

    def test_lab(self):
        result = self.client.post('/api/lab').json
        print(result)
        app.np.testing.assert_allclose(result['baselineLogits'],result['openvinoLogits'],atol=.001)

