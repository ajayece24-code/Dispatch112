import tempfile
import unittest
import wave
from pathlib import Path
from unittest.mock import patch

import numpy as np
import audio_tools as tools
from evaluate import metrics


class AudioTests(unittest.TestCase):
    def test_metrics(self):
        result = metrics([0,0,1,1],[0,1,0,1],[1,3,2,6])
        self.assertEqual(result['matrix'],[[1,1],[1,1]])
        for key in ('accuracy','precision','recall','f1','fpr','fnr'):
            self.assertEqual(result[key],0.5)
        self.assertEqual(result['median_ms'],2.5)
        self.assertIsNone(metrics([1],[1],[1])['fpr'])

    def test_import_and_restore_with_temporary_test_tones(self):
        with tempfile.TemporaryDirectory() as temp:
            base = Path(temp)
            def tone(path,freq):
                with wave.open(str(path),'wb') as out:
                    out.setparams((2,2,44100,0,'NONE','NONE'))
                    out.writeframes(np.repeat(3000*np.sin(freq*np.arange(88200)),2).astype('<i2').tobytes())
            for i in range(1,15):
                tone(base/f'{i}.wav',i*.01)
            with patch.multiple(tools,AUDIO=base,BACKUP=base/'backup',IMPORT=base/'takes'):
                tools.prepare('backup')
                source = base/'takes/4.wav'
                tone(source,0)
                with self.assertRaises(ValueError):
                    tools.prepare('import',True)
                tone(source,.21)
                with self.assertRaises(ValueError):
                    tools.prepare('import')
                tools.prepare('import',True)
                with wave.open(str(base/'4.wav')) as audio:
                    self.assertEqual(audio.getparams()[:3],(1,2,16000))
                tools.prepare('restore')
                self.assertEqual(tools.digest(base/'4.wav'),tools.digest(base/'backup/4.wav'))
