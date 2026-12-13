<div align="center">

<img src="public/favicon.svg" width="72" alt="" />

# S32K312EVB 핀 지도

**S32K312EVB-Q172 보드의 헤더와 핀 번호를 한눈에 찾는 지도**

[![Live](https://img.shields.io/badge/Live-바로_열기-e2b04a?style=for-the-badge)](https://su3uk.github.io/s32k312evb-pinmap/)

![React](https://img.shields.io/badge/React-19-14171a?style=flat-square&logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite-8-14171a?style=flat-square&logo=vite&logoColor=ffd62e)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-deployed-14171a?style=flat-square&logo=github)

</div>

<br />

## 기능

| | |
|---|---|
| **실습 자료 열기** | PDF를 열거나 화면에 끌어다 놓으면 `J38 17번` 같은 결선을 찾아 부품별 색과 이름표(GND, IA…)로 표시. 파일은 브라우저 안에서만 읽음 |
| **확대** | 오른쪽 아래 슬라이더나 마우스 휠로 100~400%, 확대한 뒤에는 끌어서 이동 |
| **초기화** | 확대 배율, 칠한 색, 불러온 실습 자료를 한 번에 지우기 |
| **테마** | 오른쪽 위 버튼으로 라이트·다크 모드 전환 (원형으로 퍼지는 애니메이션) |
| **선 색 표시** | 칸을 누를 때마다 보라 → 초록 → 파랑 → 흰색 → 검정 순으로 표시, 브라우저에 저장 |

## 헤더

| 헤더 | 위치 | 핀 | 1번 핀 |
|:---:|:---:|:---:|:---:|
| **J4** | 위쪽 왼쪽 | 30 | 오른쪽 끝 아랫줄 |
| **J2** | 위쪽 가운데 | 24 | 오른쪽 끝 아랫줄 |
| **J3** | 위쪽 오른쪽 | 30 | 오른쪽 끝 아랫줄 |
| **J39** | 아래쪽 왼쪽 | 24 | 왼쪽 끝 윗줄 |
| **J412** | 아래쪽 가운데 | 24 | 왼쪽 끝 윗줄 |
| **J38** | 아래쪽 오른쪽 | 30 | 왼쪽 끝 윗줄 |

## 번호 규칙

USB가 왼쪽, 터치패드가 오른쪽에 오도록 놓았을 때 기준입니다.

```
  위쪽 헤더 (J4 · J2 · J3)              아래쪽 헤더 (J39 · J412 · J38)

  … 9  6  3   ← 보드 가장자리             1  4  7 …   ← 칩 쪽
  … 8  5  2                               2  5  8 …
  … 7  4  1   ← 칩 쪽                     3  6  9 …   ← 보드 가장자리
         ◀ 번호 증가                             번호 증가 ▶
```

## 실행

```bash
npm install
npm run dev
```

`main` 브랜치에 push하면 GitHub Actions가 빌드해 GitHub Pages에 배포합니다.

<br />

<sub>비공식 자료이며 NXP와 관련이 없습니다. 보드 실크 표기를 기반으로 제작된 그림이라 실제 보드와 다를 수 있습니다.</sub>
