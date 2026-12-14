import unittest
from unittest.mock import patch
import os
os.environ['GAME_DEVICE']='CPU'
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
            result = self.client.get('/api/analyze/'+str(i)+'?device=CPU')
            self.assertEqual(result.status_code,200)
            self.assertIn('CPU',result.json['device'])
            self.assertGreater(result.json['ms'],0)
            print(i,result.json['margin'],result.json['ms'])

    def test_failed_gpu(self):
        with patch.object(app,'gpu_runtime',side_effect=RuntimeError('simulated')), patch.object(app,'gpu_state','Verified'):
            with self.assertLogs(app.app.logger,level='ERROR'):
                result=self.client.get('/api/analyze/5?device=GPU')
            self.assertEqual(result.json['device'],['CPU'])
            self.assertIsNone(app.gpu_runtime)

    def test_failed_initialization(self):
        with patch.object(app,'gpu_runtime',None), patch.object(app,'gpu_state','Verifying'), patch.object(app,'core') as core:
            core.compile_model.side_effect=RuntimeError('simulated')
            with self.assertLogs(app.app.logger,level='ERROR'):
                app.verify_gpu()
            self.assertIs(app.choose_runtime('AUTO'),app.runtime)

    def test_window(self):
        for i in [1,2]:
            path=app.root/'public/audio'/f'{i}.wav'
            with app.wave.open(str(path)) as f:
                a=app.np.frombuffer(f.readframes(f.getnframes()),'<i2')/32768
            app.np.testing.assert_array_equal(app.read_pcm(path),app.np.tile(a,1+64600//len(a))[:64600][None,:])

    def test_lab(self):
        result = self.client.post('/api/lab').json
        print(result)
        app.np.testing.assert_allclose(result['baselineLogits'],result['openvinoLogits'],atol=.001)

