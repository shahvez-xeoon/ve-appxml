const fs = require('fs');
const path = require('path');

const ANDROID = 'http://schemas.android.com/apk/res/android';
const XML = '<?xml version="1.0" encoding="utf-8"?>\n';
const DRAW_DURATION_MS = 900;

function createSplashVectorResources(_svg, variants) {
  const files = {};
  files['drawable/vega_bootsplash_background.xml'] = `${XML}<layer-list xmlns:android="${ANDROID}">
  <item android:drawable="?attr/bootSplashBackground" />
  <item android:drawable="?attr/bootSplashLogo" android:gravity="center" />
</layer-list>\n`;

  const vector = animated => `${XML}<vector xmlns:android="${ANDROID}"
    android:width="288dp" android:height="288dp"
    android:viewportWidth="288" android:viewportHeight="288">
  <path android:name="ring"
      android:pathData="M144,44 A100,100 0 1,1 143.99,44 Z"
      android:fillColor="#00000000"
      android:strokeColor="#6C8CFF"
      android:strokeWidth="3.5"
      android:trimPathEnd="1"
      android:strokeAlpha="${animated ? 0.22 : 0.65}" />
  ${animated ? `<path android:name="ring_draw"
      android:pathData="M144,44 A100,100 0 1,1 143.99,44 Z"
      android:fillColor="#00000000"
      android:strokeColor="#38BDF8"
      android:strokeWidth="4.5"
      android:strokeLineCap="round"
      android:trimPathEnd="0" />` : ''}
  <path android:name="aeron_glow"
      android:pathData="M144,78 C154,78 162,84 168,96 L204,174 C211,189 201,206 184,202 L156,193 C148,190 140,190 132,193 L104,202 C87,206 77,189 84,174 L120,96 C126,84 134,78 144,78 Z"
      android:fillColor="#7C5CFF" />
  <path android:name="aeron_highlight"
      android:pathData="M144,82 C152,82 158,87 163,97 L176,126 C160,115 138,118 118,144 L99,176 C95,184 91,180 94,172 L123,98 C128,87 135,82 144,82 Z"
      android:fillColor="#38BDF8"
      android:fillAlpha="0.82" />
  <path android:name="aeron_pink"
      android:pathData="M168,128 L198,176 C203,187 195,199 182,195 L154,186 C168,174 172,150 168,128 Z"
      android:fillColor="#EC4899"
      android:fillAlpha="0.85" />
  <path android:name="aeron_play"
      android:pathData="M135,127 L166,146 C171,149 171,155 166,158 L135,177 C130,180 126,176 128,171 L136,152 L128,133 C126,128 130,124 135,127 Z"
      android:fillColor="#090814" />
</vector>\n`;

  for (const variant of variants) {
    const id = variant.id.toLowerCase();
    files[`drawable/bootsplash_logo_${id}.xml`] = vector(false);
    files[`drawable/bootsplash_motion_${id}.xml`] = vector(true);
    files[`drawable/bootsplash_animated_${id}.xml`] = `${XML}<animated-vector xmlns:android="${ANDROID}"
    android:drawable="@drawable/bootsplash_motion_${id}">
  <target android:name="ring_draw" android:animation="@animator/bootsplash_ring_draw" />
  <target android:name="ring" android:animation="@animator/bootsplash_ring" />
</animated-vector>\n`;
  }
  for (const [name, property, from, to, delay, duration, interpolator] of [
    ['ring_draw', 'trimPathEnd', 0, 1, 0, DRAW_DURATION_MS, 'fast_out_slow_in'],
    ['ring', 'strokeAlpha', 0.22, 0.85, 550, 350, 'decelerate_cubic'],
  ]) {
    files[`animator/bootsplash_${name}.xml`] = `${XML}<objectAnimator xmlns:android="${ANDROID}"
    android:propertyName="${property}" android:valueFrom="${from}" android:valueTo="${to}"
    android:valueType="floatType" android:startOffset="${delay}" android:duration="${duration}"
    android:interpolator="@android:interpolator/${interpolator}" />\n`;
  }
  files['values-v31/vega_splash.xml'] = `${XML}<resources>
${variants.map(variant => `  <style name="BootTheme.${variant.id}" parent="BootTheme.Base">
    <item name="bootSplashLogo">@drawable/bootsplash_logo_${variant.id.toLowerCase()}</item>
    <item name="android:windowSplashScreenAnimatedIcon">@drawable/bootsplash_motion_${variant.id.toLowerCase()}</item>
  </style>`).join('\n')}
</resources>\n`;
  return files;
}

function writeSplashVectorResources(_projectRoot, resRoot, variants) {
  const files = createSplashVectorResources('', variants);
  for (const [relative, contents] of Object.entries(files)) {
    const target = path.join(resRoot, relative);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, contents);
  }
  for (const density of ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']) {
    for (const variant of variants) {
      const old = path.join(resRoot, `drawable-${density}`, `bootsplash_logo_${variant.id.toLowerCase()}.png`);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }
  }
}

module.exports = {createSplashVectorResources, writeSplashVectorResources};
