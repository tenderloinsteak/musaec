# 무색 소개 영상 TTS 준비

영상 편집은 시작하지 않았다. 이 폴더에는 음성 후보를 비교할 짧은 샘플과 재현 가능한 로컬 설정만 둔다.

## 음성 샘플

세 샘플은 같은 첫 문장으로 만들었다. macOS 한국어 음성, 165 wpm, WAV 48 kHz, mono, 16-bit PCM 설정을 사용했다.

- `auditions/yuna.wav` — Yuna
- `auditions/flo.wav` — Flo
- `auditions/eddy.wav` — Eddy

## 같은 설정으로 생성하기

1. 내레이션 한 구간을 UTF-8 텍스트 파일로 저장한다.
2. 아래 명령에서 `Yuna`와 입력 파일명을 선택한다.
3. 각 구간을 별도 WAV 파일로 출력한다.

```sh
say -v 'Yuna (한국어(한국))' -r 165 \
  --file-format=WAVE --data-format=LEI16@48000 --channels=1 \
  -o narration-01.wav -f narration-01.txt
```

API 키나 외부 계정 없이 이 Mac에서 생성할 수 있다. 편집용 음성 본편은 음성 후보와 대본을 정한 뒤 만든다.
