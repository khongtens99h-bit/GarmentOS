param(
  [string]$Source = 'C:\Users\khong\Videos\Screen Recordings\Screen Recording 2026-12-16 142211.mp4',
  [string]$Output = (Join-Path $PSScriptRoot '..\assets\videos\garment-sew-pro-demo.mp4')
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$ffmpeg = 'C:\Users\khong\AppData\Local\CapCut\Apps\8.6.0.3667\ffmpeg.exe'
$overlayDir = Join-Path $PSScriptRoot '..\assets\videos\overlays'
New-Item -ItemType Directory -Force -Path $overlayDir, (Split-Path $Output -Parent) | Out-Null
$chapters = @(
  @{Index='00'; Title='GARMENT SEW PRO'; Sub='Kiểm tra rập và thông số ráp trước khi sản xuất'; Start=0; End=8},
  @{Index='01'; Title='THIẾT LẬP THÔNG SỐ'; Sub='Chọn cấu hình ráp và xem trước hai mặt rập'; Start=16; End=24},
  @{Index='02'; Title='ĐỐI CHIẾU THIẾT KẾ'; Sub='Quan sát vị trí họa tiết trên thân áo'; Start=46; End=54},
  @{Index='03'; Title='RÀ SOÁT TỪNG BỘ'; Sub='Chuyển giữa các mẫu để kiểm phần cổ, tay và thân'; Start=84; End=92},
  @{Index='04'; Title='XEM LẠI TRƯỚC KHI XUẤT'; Sub='Phóng to chi tiết cần kiểm tra trên file rập'; Start=116; End=124}
)
foreach ($chapter in $chapters) {
  $path = Join-Path $overlayDir ("chapter-$($chapter.Index).png")
  $bitmap = [System.Drawing.Bitmap]::new(1920,1080,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $graphics.Clear([System.Drawing.Color]::Transparent)
  $graphics.FillRectangle([System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(238,13,20,29)),0,0,1920,116)
  $graphics.FillRectangle([System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255,249,115,22)),0,0,12,116)
  $fontTitle = [System.Drawing.Font]::new('Segoe UI Semibold',31,[System.Drawing.FontStyle]::Bold)
  $fontSub = [System.Drawing.Font]::new('Segoe UI',20)
  $fontIndex = [System.Drawing.Font]::new('Consolas',19,[System.Drawing.FontStyle]::Bold)
  $graphics.DrawString($chapter.Index,$fontIndex,[System.Drawing.Brushes]::Orange,38,20)
  $graphics.DrawString($chapter.Title,$fontTitle,[System.Drawing.Brushes]::White,95,12)
  $graphics.DrawString($chapter.Sub,$fontSub,[System.Drawing.Brushes]::LightGray,96,65)
  $bitmap.Save($path,[System.Drawing.Imaging.ImageFormat]::Png)
  $fontTitle.Dispose(); $fontSub.Dispose(); $fontIndex.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
}
$inputs = @('-y','-hide_banner','-loglevel','error','-i',$Source)
foreach ($chapter in $chapters) { $inputs += @('-loop','1','-i',(Join-Path $overlayDir ("chapter-$($chapter.Index).png"))) }
$filter = '[0:v]scale=1920:1035:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x101720,setsar=1[base]'
for ($i=0; $i -lt $chapters.Count; $i++) {
  $input = if ($i -eq 0) {'base'} else {"v$i"}
  $outputLabel = "v$($i+1)"
  $filter += ";[$input][$($i+1):v]overlay=0:0:enable='between(t,$($chapters[$i].Start),$($chapters[$i].End))':shortest=1[$outputLabel]"
}
& $ffmpeg @inputs '-filter_complex' $filter '-map' "[v$($chapters.Count)]" '-an' '-c:v' 'h264_nvenc' '-b:v' '3M' '-pix_fmt' 'yuv420p' '-movflags' '+faststart' $Output
if ($LASTEXITCODE -ne 0) { throw "FFmpeg failed with exit code $LASTEXITCODE" }
Write-Output $Output
