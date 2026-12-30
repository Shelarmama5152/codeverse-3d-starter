export const themeStorageKey = 'codeverse-theme';
export const themeDuration = 500;

export const appearance = {
  light: {
    chrome: '#fff8ef',
    scene: {
      background: '#fff6eb', ink: '#101526', muted: '#57524b', labelOutline: '#fff8e9',
      grid: '#cdbfa7', gridMajor: '#b5a48f', outline: '#222738', arrow: '#283847',
      cream: '#ffebd5', lower: '#e3ceb0', frame: '#f4e4c9', active: '#fbd6bf', base: '#f4beaa',
      returned: '#f5ddbc', violet: '#7b5354', cyan: '#6b7473',
      stripe: '#ed8261', stripeLight: '#f3b6a0',
      constant: '#ffe3c5', logarithmic: '#ffe0c3', linear: '#ffe1c6', quadratic: '#ffdec0',
      ambient: '#fff4e0', key: '#fff4e1', rim: '#ffe0cd', ring: '#283847',
    },
  },
  dark: {
    chrome: '#0c142a',
    scene: {
      background: '#0d152e', ink: '#f0f7ff', muted: '#c0d2ea', labelOutline: '#101a35',
      grid: '#293e64', gridMajor: '#405479', outline: '#82e8ef', arrow: '#78edf1',
      cream: '#243861', lower: '#151f42', frame: '#283d68', active: '#2e547a', base: '#4e387f',
      returned: '#3f3972', violet: '#c4a5ff', cyan: '#82edf6',
      stripe: '#ed8261', stripeLight: '#f3b6a0',
      constant: '#233fb0', logarithmic: '#104b91', linear: '#253db6', quadratic: '#5b2db8',
      ambient: '#c8daf9', key: '#8acbff', rim: '#a784ee', ring: '#75dbe9',
    },
  },
} as const;
