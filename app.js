const defaultState = {
  data: "https://example.com",
  size: 320,
  margin: 8,
  errorCorrectionLevel: "M",
  dotsType: "rounded",
  cornersSquareType: "extra-rounded",
  cornersDotType: "dot",
  dotsColor: "#0e3a43",
  backgroundColor: "#f6f1e8",
  transparentBackground: false,
  useGradient: false,
  gradientColor: "#ff8b3d",
  gradientRotation: 45,
  logoSourceImage: "",
  logoImage: "",
  logoSize: 0.35,
  logoMargin: 6,
  hideBackgroundDots: true,
  logoShieldEnabled: true,
  logoShieldColor: "#ffffff",
  logoShieldPadding: 10,
  logoShieldRadius: 12,
  logoShieldBorderWidth: 0,
  logoShieldBorderColor: "#ffffff",
  boostErrorCorrectionForLogo: true
};

const state = { ...defaultState };

const refs = {
  dataInput: document.getElementById("dataInput"),
  sizeInput: document.getElementById("sizeInput"),
  marginInput: document.getElementById("marginInput"),
  errorCorrectionInput: document.getElementById("errorCorrectionInput"),
  dotsTypeInput: document.getElementById("dotsTypeInput"),
  cornersSquareTypeInput: document.getElementById("cornersSquareTypeInput"),
  cornersDotTypeInput: document.getElementById("cornersDotTypeInput"),
  dotsColorInput: document.getElementById("dotsColorInput"),
  backgroundColorInput: document.getElementById("backgroundColorInput"),
  transparentBackgroundInput: document.getElementById("transparentBackgroundInput"),
  useGradientInput: document.getElementById("useGradientInput"),
  gradientColorInput: document.getElementById("gradientColorInput"),
  gradientRotationInput: document.getElementById("gradientRotationInput"),
  logoInput: document.getElementById("logoInput"),
  clearLogoBtn: document.getElementById("clearLogoBtn"),
  logoSizeInput: document.getElementById("logoSizeInput"),
  logoMarginInput: document.getElementById("logoMarginInput"),
  hideBackgroundDotsInput: document.getElementById("hideBackgroundDotsInput"),
  logoShieldInput: document.getElementById("logoShieldInput"),
  logoShieldColorInput: document.getElementById("logoShieldColorInput"),
  logoShieldPaddingInput: document.getElementById("logoShieldPaddingInput"),
  logoShieldRadiusInput: document.getElementById("logoShieldRadiusInput"),
  logoShieldBorderWidthInput: document.getElementById("logoShieldBorderWidthInput"),
  logoShieldBorderColorInput: document.getElementById("logoShieldBorderColorInput"),
  boostErrorCorrectionInput: document.getElementById("boostErrorCorrectionInput"),
  filenameInput: document.getElementById("filenameInput"),
  formatInput: document.getElementById("formatInput"),
  randomizeBtn: document.getElementById("randomizeBtn"),
  resetBtn: document.getElementById("resetBtn"),
  downloadBtn: document.getElementById("downloadBtn"),
  qrMount: document.getElementById("qrMount"),
  statusText: document.getElementById("statusText"),
  sizeValue: document.getElementById("sizeValue"),
  marginValue: document.getElementById("marginValue"),
  rotationValue: document.getElementById("rotationValue"),
  logoSizeValue: document.getElementById("logoSizeValue"),
  logoMarginValue: document.getElementById("logoMarginValue"),
  logoShieldPaddingValue: document.getElementById("logoShieldPaddingValue"),
  logoShieldRadiusValue: document.getElementById("logoShieldRadiusValue"),
  logoShieldBorderWidthValue: document.getElementById("logoShieldBorderWidthValue")
};

if (typeof QRCodeStyling === "undefined") {
  refs.statusText.textContent = "QR library failed to load.";
  throw new Error("QRCodeStyling was not loaded.");
}

const qrCode = new QRCodeStyling(buildQrOptions(state));
qrCode.append(refs.qrMount);

let logoRenderVersion = 0;
let statusResetHandle = 0;

syncUiWithState();
attachEvents();
updateQr();

function attachEvents() {
  refs.dataInput.addEventListener("input", () => {
    state.data = refs.dataInput.value;
    updateQr();
  });

  refs.sizeInput.addEventListener("input", () => {
    state.size = Number(refs.sizeInput.value);
    refs.sizeValue.textContent = String(state.size);
    updateQr();
  });

  refs.marginInput.addEventListener("input", () => {
    state.margin = Number(refs.marginInput.value);
    refs.marginValue.textContent = String(state.margin);
    updateQr();
  });

  refs.errorCorrectionInput.addEventListener("change", () => {
    state.errorCorrectionLevel = refs.errorCorrectionInput.value;
    updateQr();
  });

  refs.dotsTypeInput.addEventListener("change", () => {
    state.dotsType = refs.dotsTypeInput.value;
    updateQr();
  });

  refs.cornersSquareTypeInput.addEventListener("change", () => {
    state.cornersSquareType = refs.cornersSquareTypeInput.value;
    updateQr();
  });

  refs.cornersDotTypeInput.addEventListener("change", () => {
    state.cornersDotType = refs.cornersDotTypeInput.value;
    updateQr();
  });

  refs.dotsColorInput.addEventListener("input", () => {
    state.dotsColor = refs.dotsColorInput.value;
    updateQr();
  });

  refs.backgroundColorInput.addEventListener("input", () => {
    state.backgroundColor = refs.backgroundColorInput.value;
    updateQr();
  });

  refs.transparentBackgroundInput.addEventListener("change", () => {
    state.transparentBackground = refs.transparentBackgroundInput.checked;
    updateBackgroundFieldState();
    updateQr();
  });

  refs.useGradientInput.addEventListener("change", () => {
    state.useGradient = refs.useGradientInput.checked;
    updateGradientFieldState();
    updateQr();
  });

  refs.gradientColorInput.addEventListener("input", () => {
    state.gradientColor = refs.gradientColorInput.value;
    updateQr();
  });

  refs.gradientRotationInput.addEventListener("input", () => {
    state.gradientRotation = Number(refs.gradientRotationInput.value);
    refs.rotationValue.textContent = String(state.gradientRotation);
    updateQr();
  });

  refs.logoInput.addEventListener("change", async () => {
    const [file] = refs.logoInput.files || [];
    if (!file) {
      return;
    }

    try {
      state.logoSourceImage = await toDataUrl(file);
      await refreshLogoAndUpdateQr();
      setTemporaryStatus("Logo integrated.");
    } catch (error) {
      setTemporaryStatus("Could not read logo file.");
    }
  });

  refs.clearLogoBtn.addEventListener("click", () => {
    state.logoSourceImage = "";
    state.logoImage = "";
    refs.logoInput.value = "";
    updateQr();
    setTemporaryStatus("Logo removed.");
  });

  refs.logoSizeInput.addEventListener("input", () => {
    const rawSize = Number(refs.logoSizeInput.value);
    state.logoSize = rawSize / 100;
    refs.logoSizeValue.textContent = String(rawSize);
    updateQr();
  });

  refs.logoMarginInput.addEventListener("input", () => {
    state.logoMargin = Number(refs.logoMarginInput.value);
    refs.logoMarginValue.textContent = String(state.logoMargin);
    updateQr();
  });

  refs.hideBackgroundDotsInput.addEventListener("change", () => {
    state.hideBackgroundDots = refs.hideBackgroundDotsInput.checked;
    updateQr();
  });

  refs.logoShieldInput.addEventListener("change", () => {
    state.logoShieldEnabled = refs.logoShieldInput.checked;
    updateLogoShieldFieldState();
    void refreshLogoAndUpdateQr();
  });

  refs.logoShieldColorInput.addEventListener("input", () => {
    state.logoShieldColor = refs.logoShieldColorInput.value;
    void refreshLogoAndUpdateQr();
  });

  refs.logoShieldPaddingInput.addEventListener("input", () => {
    state.logoShieldPadding = Number(refs.logoShieldPaddingInput.value);
    refs.logoShieldPaddingValue.textContent = String(state.logoShieldPadding);
    void refreshLogoAndUpdateQr();
  });

  refs.logoShieldRadiusInput.addEventListener("input", () => {
    state.logoShieldRadius = Number(refs.logoShieldRadiusInput.value);
    refs.logoShieldRadiusValue.textContent = String(state.logoShieldRadius);
    void refreshLogoAndUpdateQr();
  });

  refs.logoShieldBorderWidthInput.addEventListener("input", () => {
    state.logoShieldBorderWidth = Number(refs.logoShieldBorderWidthInput.value);
    refs.logoShieldBorderWidthValue.textContent = String(state.logoShieldBorderWidth);
    void refreshLogoAndUpdateQr();
  });

  refs.logoShieldBorderColorInput.addEventListener("input", () => {
    state.logoShieldBorderColor = refs.logoShieldBorderColorInput.value;
    void refreshLogoAndUpdateQr();
  });

  refs.boostErrorCorrectionInput.addEventListener("change", () => {
    state.boostErrorCorrectionForLogo = refs.boostErrorCorrectionInput.checked;
    updateQr();
  });

  refs.randomizeBtn.addEventListener("click", async () => {
    applyRandomStyle();
    syncUiWithState();
    await refreshLogoAndUpdateQr();
    setTemporaryStatus("Random style applied.");
  });

  refs.resetBtn.addEventListener("click", async () => {
    Object.assign(state, { ...defaultState });
    refs.logoInput.value = "";
    syncUiWithState();
    await refreshLogoAndUpdateQr();
    setTemporaryStatus("Defaults restored.");
  });

  refs.downloadBtn.addEventListener("click", () => {
    const name = sanitizeFilename(refs.filenameInput.value.trim()) || "custom-qr";
    let extension = refs.formatInput.value;

    if (state.transparentBackground && extension === "jpeg") {
      extension = "png";
      refs.formatInput.value = extension;
      setTemporaryStatus("Switched to PNG: JPEG does not support transparency.");
    }

    qrCode.download({
      name,
      extension
    });

    setTemporaryStatus(`Downloaded ${name}.${extension}`);
  });
}

function buildQrOptions(currentState) {
  const dotsOptions = {
    type: currentState.dotsType
  };

  if (currentState.useGradient) {
    dotsOptions.gradient = {
      type: "linear",
      rotation: toRadians(currentState.gradientRotation),
      colorStops: [
        { offset: 0, color: currentState.dotsColor },
        { offset: 1, color: currentState.gradientColor }
      ]
    };
  } else {
    dotsOptions.color = currentState.dotsColor;
  }

  return {
    width: currentState.size,
    height: currentState.size,
    data: currentState.data.trim() ? currentState.data : " ",
    margin: currentState.margin,
    qrOptions: {
      errorCorrectionLevel: getEffectiveErrorCorrectionLevel(currentState)
    },
    dotsOptions,
    cornersSquareOptions: {
      type: currentState.cornersSquareType,
      color: currentState.dotsColor
    },
    cornersDotOptions: {
      type: currentState.cornersDotType,
      color: currentState.dotsColor
    },
    backgroundOptions: {
      color: currentState.transparentBackground ? "rgba(0,0,0,0)" : currentState.backgroundColor
    },
    image: currentState.logoImage || undefined,
    imageOptions: {
      imageSize: currentState.logoSize,
      margin: currentState.logoMargin,
      hideBackgroundDots: currentState.hideBackgroundDots,
      crossOrigin: "anonymous"
    }
  };
}

function updateQr() {
  qrCode.update(buildQrOptions(state));
  clearTimeout(statusResetHandle);
  statusResetHandle = 0;
  refs.statusText.textContent = buildStatusText();
}

function buildStatusText() {
  const trimmed = state.data.trim();
  const effective = getEffectiveErrorCorrectionLevel(state);
  const boosted = state.boostErrorCorrectionForLogo && state.logoImage && state.errorCorrectionLevel !== "H";
  const correctionLabel = boosted ? `ECC ${effective} (logo boost)` : `ECC ${effective}`;
  return trimmed ? `${trimmed.length} chars | ${correctionLabel}` : `Enter text or URL | ${correctionLabel}`;
}

function setTemporaryStatus(text) {
  clearTimeout(statusResetHandle);
  refs.statusText.textContent = text;
  statusResetHandle = window.setTimeout(() => {
    refs.statusText.textContent = buildStatusText();
  }, 1800);
}

function getEffectiveErrorCorrectionLevel(currentState) {
  if (currentState.boostErrorCorrectionForLogo && currentState.logoImage && currentState.errorCorrectionLevel !== "H") {
    return "H";
  }

  return currentState.errorCorrectionLevel;
}

function syncUiWithState() {
  refs.dataInput.value = state.data;
  refs.sizeInput.value = String(state.size);
  refs.marginInput.value = String(state.margin);
  refs.errorCorrectionInput.value = state.errorCorrectionLevel;
  refs.dotsTypeInput.value = state.dotsType;
  refs.cornersSquareTypeInput.value = state.cornersSquareType;
  refs.cornersDotTypeInput.value = state.cornersDotType;
  refs.dotsColorInput.value = state.dotsColor;
  refs.backgroundColorInput.value = state.backgroundColor;
  refs.transparentBackgroundInput.checked = state.transparentBackground;
  refs.useGradientInput.checked = state.useGradient;
  refs.gradientColorInput.value = state.gradientColor;
  refs.gradientRotationInput.value = String(state.gradientRotation);
  refs.logoSizeInput.value = String(Math.round(state.logoSize * 100));
  refs.logoMarginInput.value = String(state.logoMargin);
  refs.hideBackgroundDotsInput.checked = state.hideBackgroundDots;
  refs.logoShieldInput.checked = state.logoShieldEnabled;
  refs.logoShieldColorInput.value = state.logoShieldColor;
  refs.logoShieldPaddingInput.value = String(state.logoShieldPadding);
  refs.logoShieldRadiusInput.value = String(state.logoShieldRadius);
  refs.logoShieldBorderWidthInput.value = String(state.logoShieldBorderWidth);
  refs.logoShieldBorderColorInput.value = state.logoShieldBorderColor;
  refs.boostErrorCorrectionInput.checked = state.boostErrorCorrectionForLogo;

  refs.sizeValue.textContent = String(state.size);
  refs.marginValue.textContent = String(state.margin);
  refs.rotationValue.textContent = String(state.gradientRotation);
  refs.logoSizeValue.textContent = String(Math.round(state.logoSize * 100));
  refs.logoMarginValue.textContent = String(state.logoMargin);
  refs.logoShieldPaddingValue.textContent = String(state.logoShieldPadding);
  refs.logoShieldRadiusValue.textContent = String(state.logoShieldRadius);
  refs.logoShieldBorderWidthValue.textContent = String(state.logoShieldBorderWidth);

  updateGradientFieldState();
  updateBackgroundFieldState();
  updateLogoShieldFieldState();
}

function updateGradientFieldState() {
  refs.gradientColorInput.disabled = !state.useGradient;
  refs.gradientRotationInput.disabled = !state.useGradient;
}

function updateBackgroundFieldState() {
  refs.backgroundColorInput.disabled = state.transparentBackground;
}

function updateLogoShieldFieldState() {
  const disabled = !state.logoShieldEnabled;
  refs.logoShieldColorInput.disabled = disabled;
  refs.logoShieldPaddingInput.disabled = disabled;
  refs.logoShieldRadiusInput.disabled = disabled;
  refs.logoShieldBorderWidthInput.disabled = disabled;
  refs.logoShieldBorderColorInput.disabled = disabled;
}

async function refreshLogoAndUpdateQr() {
  if (!state.logoSourceImage) {
    state.logoImage = "";
    updateQr();
    return;
  }

  const renderVersion = ++logoRenderVersion;

  try {
    const integratedLogo = await buildIntegratedLogo(state.logoSourceImage, {
      shieldEnabled: state.logoShieldEnabled,
      shieldColor: state.logoShieldColor,
      shieldPadding: state.logoShieldPadding,
      shieldRadius: state.logoShieldRadius,
      borderWidth: state.logoShieldBorderWidth,
      borderColor: state.logoShieldBorderColor
    });

    if (renderVersion !== logoRenderVersion) {
      return;
    }

    state.logoImage = integratedLogo;
    updateQr();
  } catch (error) {
    if (renderVersion !== logoRenderVersion) {
      return;
    }

    state.logoImage = state.logoSourceImage;
    updateQr();
    setTemporaryStatus("Logo shield failed. Using original logo.");
  }
}

async function buildIntegratedLogo(sourceDataUrl, options) {
  const image = await loadImage(sourceDataUrl);
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  const longestSide = Math.max(width, height);
  const scale = longestSide > 420 ? 420 / longestSide : 1;
  const drawWidth = Math.max(1, Math.round(width * scale));
  const drawHeight = Math.max(1, Math.round(height * scale));

  if (!options.shieldEnabled) {
    const plainCanvas = document.createElement("canvas");
    plainCanvas.width = drawWidth;
    plainCanvas.height = drawHeight;
    const plainCtx = plainCanvas.getContext("2d");
    if (!plainCtx) {
      throw new Error("Canvas context is unavailable.");
    }
    plainCtx.drawImage(image, 0, 0, drawWidth, drawHeight);
    return plainCanvas.toDataURL("image/png");
  }

  const outerInset = options.shieldPadding + options.borderWidth;
  const canvas = document.createElement("canvas");
  canvas.width = drawWidth + outerInset * 2;
  canvas.height = drawHeight + outerInset * 2;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context is unavailable.");
  }
  const maxRadius = Math.min(canvas.width, canvas.height) / 2;
  const shieldRadius = clamp(options.shieldRadius, 0, maxRadius);

  drawRoundedRectPath(ctx, 0, 0, canvas.width, canvas.height, shieldRadius);
  ctx.fillStyle = options.shieldColor;
  ctx.fill();

  if (options.borderWidth > 0) {
    const inset = options.borderWidth / 2;
    const borderRadius = clamp(shieldRadius - inset, 0, maxRadius);
    drawRoundedRectPath(ctx, inset, inset, canvas.width - inset * 2, canvas.height - inset * 2, borderRadius);
    ctx.strokeStyle = options.borderColor;
    ctx.lineWidth = options.borderWidth;
    ctx.stroke();
  }

  const imageX = outerInset;
  const imageY = outerInset;
  const imageRadius = clamp(shieldRadius - options.borderWidth, 0, Math.min(drawWidth, drawHeight) / 2);

  ctx.save();
  drawRoundedRectPath(ctx, imageX, imageY, drawWidth, drawHeight, imageRadius);
  ctx.clip();
  ctx.drawImage(image, imageX, imageY, drawWidth, drawHeight);
  ctx.restore();

  return canvas.toDataURL("image/png");
}

function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const safeRadius = clamp(radius, 0, Math.min(width, height) / 2);
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.lineTo(x + width - safeRadius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  ctx.lineTo(x + width, y + height - safeRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  ctx.lineTo(x + safeRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  ctx.lineTo(x, y + safeRadius);
  ctx.quadraticCurveTo(x, y, x + safeRadius, y);
  ctx.closePath();
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load logo image."));
    image.src = source;
  });
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function sanitizeFilename(name) {
  return name.replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "-");
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function applyRandomStyle() {
  const palettes = [
    { primary: "#1d3557", secondary: "#e76f51", background: "#f1faee" },
    { primary: "#114b5f", secondary: "#f45b69", background: "#faf3dd" },
    { primary: "#023047", secondary: "#fb8500", background: "#ffedd8" },
    { primary: "#243c5a", secondary: "#7dbbc3", background: "#f7f2e9" },
    { primary: "#0b3c49", secondary: "#ff6b35", background: "#fff4d6" }
  ];

  const dotsTypes = ["rounded", "square", "dots", "classy", "classy-rounded", "extra-rounded"];
  const cornerSquareTypes = ["square", "dot", "extra-rounded"];
  const cornerDotTypes = ["square", "dot"];

  const palette = palettes[randomInt(0, palettes.length - 1)];
  state.useGradient = Math.random() >= 0.35;
  state.transparentBackground = Math.random() >= 0.82;
  state.dotsColor = palette.primary;
  state.gradientColor = palette.secondary;
  state.backgroundColor = palette.background;
  state.gradientRotation = randomInt(0, 360);
  state.dotsType = dotsTypes[randomInt(0, dotsTypes.length - 1)];
  state.cornersSquareType = cornerSquareTypes[randomInt(0, cornerSquareTypes.length - 1)];
  state.cornersDotType = cornerDotTypes[randomInt(0, cornerDotTypes.length - 1)];
  state.margin = randomInt(0, 18);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
