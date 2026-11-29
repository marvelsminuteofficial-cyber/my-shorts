# Splice the fixed slice (story frames 590-1715) into the full cloud render, mux the faded mix, burn captions.
# usage: powershell -File scripts/finish_short1.ps1 [-Part out\cloud\Short1Fix.mp4] [-Full out\cloud\Short1-1.mp4]
param(
  [string]$Part = "out\cloud\Short1Fix.mp4",
  [string]$Full = "out\cloud\Short1-1.mp4",
  [string]$Mix  = "audio\mix_faded.wav",
  [string]$Ass  = "out\short1\captions.ass",
  [string]$Out  = "final_short1_v2.mp4"
)
$ErrorActionPreference = "Stop"
$fps = 30; $lo = 590; $hi = 1715                      # fixed range (inclusive)
$nFull = 1889; $nPart = $hi - $lo + 1                 # 1126

# 0. fade-out tail on the mix (0.5 s) -- audio/mix_faded.wav, 48 kHz stereo 24-bit
if (-not (Test-Path $Mix)) {
  $d = [double](ffprobe -v error -show_entries format=duration -of csv=p=0 audio\mix.wav)
  $st = [math]::Round($d - 0.5, 6).ToString([System.Globalization.CultureInfo]::InvariantCulture)
  Write-Output "mix.wav $d s -> afade out at $st s"
  ffmpeg -y -v error -i audio\mix.wav -af "afade=t=out:st=$st:d=0.5" -c:a pcm_s24le $Mix
}

# 1. splice: 0-589 | new 590-1715 | 1716-1888, video only (one high-quality encode)
ffmpeg -y -v error -i $Full -i $Part -filter_complex (
  "[0:v]trim=start_frame=0:end_frame=$lo,setpts=PTS-STARTPTS[v0];" +
  "[1:v]trim=start_frame=0:end_frame=$nPart,setpts=PTS-STARTPTS[v1];" +
  "[0:v]trim=start_frame=$($hi + 1),setpts=PTS-STARTPTS[v2];" +
  "[v0][v1][v2]concat=n=3:v=1:a=0[vout]"
) -map "[vout]" -r $fps -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p out\short1_spliced.mp4

# 2. verify the splice kept every frame exactly once
$frames = (ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 out\short1_spliced.mp4)
if ([int]$frames -ne $nFull) { throw "spliced frame count $frames != $nFull" }
Write-Output "spliced frames: $frames (expected $nFull)"

# 3. mux with the local mix (never re-encode the picture)
ffmpeg -y -v error -i out\short1_spliced.mp4 -i $Mix -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -movflags +faststart out\short1_mux.mp4

# 4. burn the Ricks Clips word-by-word captions
ffmpeg -y -v error -i out\short1_mux.mp4 -vf "subtitles=$Ass" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart $Out
Write-Output "wrote $Out"