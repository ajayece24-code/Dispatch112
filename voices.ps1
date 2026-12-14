$ErrorActionPreference="Stop"
Set-Location $PSScriptRoot
Add-Type -AssemblyName System.Speech
New-Item -ItemType Directory -Force public/audio | Out-Null
$s=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices=@($s.GetInstalledVoices().VoiceInfo.Name)
$format=[System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(16000,16,1)
foreach($m in (Get-Content -Raw -Encoding utf8 missions.json | ConvertFrom-Json)){
 foreach($c in $m.calls){
  $s.SelectVoice($voices[$c.id % $voices.Length])
  $s.Rate=($c.id % 4)-1
  $s.SetOutputToWaveFile("$PSScriptRoot/public/audio/$($c.id).wav",$format)
  $s.Speak($c.line)
  $s.SetOutputToNull()
 }
}
$s.Dispose()
