import { useRef, useState } from 'react';
import {
  Box,
  Button,
  Group,
  MantineProvider,
  SegmentedControl,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { BACKGROUNDS, BACKGROUND_IDS, isBackgroundId } from './domain/backgrounds';
import {
  FIREFLY_BLINK_SPEEDS,
  FIREFLY_BLINK_SPEED_IDS,
  blinkPeriodLabel,
  isFireflyBlinkSpeedId,
} from './domain/blinkSpeeds';
import type { FireflyBlinkSpeedId } from './domain/blinkSpeeds';
import {
  FIREFLY_MOVE_SPEEDS,
  FIREFLY_MOVE_SPEED_IDS,
  isFireflyMoveSpeedId,
} from './domain/moveSpeeds';
import type { FireflyMoveSpeedId } from './domain/moveSpeeds';
import type { BackgroundId } from './domain/backgrounds';
import {
  FIREFLY_AUTO_COLOR_LABEL,
  FIREFLY_COLORS,
  FIREFLY_COLOR_MODE_IDS,
  isFireflyColorModeId,
} from './domain/colors';
import type { FireflyColorModeId } from './domain/colors';
import { FIREFLY_SIZES, FIREFLY_SIZE_IDS, isFireflySizeId } from './domain/sizes';
import { FIREFLY_MAX_COUNTS, FIREFLY_MAX_COUNT_IDS, isFireflyMaxCountId } from './domain/counts';
import type { FireflyMaxCountId } from './domain/counts';
import type { FireflySizeId } from './domain/sizes';
import { STAR_COUNTS, STAR_COUNT_IDS, isStarCountId } from './domain/stars';
import { MOON_COLORS, MOON_COLOR_IDS, isMoonColorId } from './domain/moonColors';
import { MOON_SIZES, MOON_SIZE_IDS, isMoonSizeId } from './domain/moonSizes';
import { STAR_COLORS, STAR_COLOR_IDS, isStarColorId } from './domain/starColors';
import {
  STAR_BRIGHTNESSES,
  STAR_BRIGHTNESS_IDS,
  isStarBrightnessId,
} from './domain/starBrightnesses';
import type { StarBrightnessId } from './domain/starBrightnesses';
import type { StarColorId } from './domain/starColors';
import type { MoonColorId } from './domain/moonColors';
import type { MoonSizeId } from './domain/moonSizes';
import type { StarCountId } from './domain/stars';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './domain/storage';
import { FireflyCanvas } from './components/FireflyCanvas';
import { downloadCanvasPng } from './lib/download';

// ヒカリのモリ。画面をなぞるとホタルが舞うインタラクティブ作品。
// 表示ラベルには漢字を使わない（フォントの都合。pomodoro-timer と同じルール）。
export default function App() {
  const [soundOn, setSoundOn] = useState(() => loadSettings().soundOn);
  const [colorId, setColorId] = useState<FireflyColorModeId>(() => loadSettings().colorId);
  const [sizeId, setSizeId] = useState<FireflySizeId>(() => loadSettings().sizeId);
  const [maxCountId, setMaxCountId] = useState<FireflyMaxCountId>(() => loadSettings().maxCountId);
  const [backgroundId, setBackgroundId] = useState<BackgroundId>(() => loadSettings().backgroundId);
  const [blinkSpeedId, setBlinkSpeedId] = useState<FireflyBlinkSpeedId>(
    () => loadSettings().blinkSpeedId,
  );
  const [trailOn, setTrailOn] = useState(() => loadSettings().trailOn);
  const [moonOn, setMoonOn] = useState(() => loadSettings().moonOn);
  const [starCountId, setStarCountId] = useState<StarCountId>(() => loadSettings().starCountId);
  const [blinkRandomOn, setBlinkRandomOn] = useState(() => loadSettings().blinkRandomOn);
  const [moveSpeedId, setMoveSpeedId] = useState<FireflyMoveSpeedId>(
    () => loadSettings().moveSpeedId,
  );
  const [starTwinkleOn, setStarTwinkleOn] = useState(() => loadSettings().starTwinkleOn);
  const [moonSizeId, setMoonSizeId] = useState<MoonSizeId>(() => loadSettings().moonSizeId);
  const [starColorId, setStarColorId] = useState<StarColorId>(() => loadSettings().starColorId);
  const [starBrightnessId, setStarBrightnessId] = useState<StarBrightnessId>(
    () => loadSettings().starBrightnessId,
  );
  const [moonColorId, setMoonColorId] = useState<MoonColorId>(() => loadSettings().moonColorId);
  const [count, setCount] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    saveSettings({
      soundOn: next,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleColorChange = (value: string) => {
    if (!isFireflyColorModeId(value)) return;
    setColorId(value);
    saveSettings({
      soundOn,
      colorId: value,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleSizeChange = (value: string) => {
    if (!isFireflySizeId(value)) return;
    setSizeId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId: value,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleMaxCountChange = (value: string) => {
    if (!isFireflyMaxCountId(value)) return;
    setMaxCountId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId: value,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleBackgroundChange = (value: string) => {
    if (!isBackgroundId(value)) return;
    setBackgroundId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId: value,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleBlinkSpeedChange = (value: string) => {
    if (!isFireflyBlinkSpeedId(value)) return;
    setBlinkSpeedId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId: value,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const toggleTrail = () => {
    const next = !trailOn;
    setTrailOn(next);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn: next,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const toggleMoon = () => {
    const next = !moonOn;
    setMoonOn(next);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn: next,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleStarCountChange = (value: string) => {
    if (!isStarCountId(value)) return;
    setStarCountId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId: value,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const toggleBlinkRandom = () => {
    const next = !blinkRandomOn;
    setBlinkRandomOn(next);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn: next,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleMoveSpeedChange = (value: string) => {
    if (!isFireflyMoveSpeedId(value)) return;
    setMoveSpeedId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId: value,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const toggleStarTwinkle = () => {
    const next = !starTwinkleOn;
    setStarTwinkleOn(next);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn: next,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleMoonSizeChange = (value: string) => {
    if (!isMoonSizeId(value)) return;
    setMoonSizeId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId: value,
      starColorId,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleStarColorChange = (value: string) => {
    if (!isStarColorId(value)) return;
    setStarColorId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId: value,
      starBrightnessId,
      moonColorId,
    });
  };

  const handleStarBrightnessChange = (value: string) => {
    if (!isStarBrightnessId(value)) return;
    setStarBrightnessId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId: value,
      moonColorId,
    });
  };

  const handleMoonColorChange = (value: string) => {
    if (!isMoonColorId(value)) return;
    setMoonColorId(value);
    saveSettings({
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId: value,
    });
  };

  const handleSaveImage = () => {
    if (canvasRef.current !== null) {
      downloadCanvasPng(canvasRef.current);
    }
  };

  const handleResetSettings = () => {
    setSoundOn(DEFAULT_SETTINGS.soundOn);
    setColorId(DEFAULT_SETTINGS.colorId);
    setSizeId(DEFAULT_SETTINGS.sizeId);
    setMaxCountId(DEFAULT_SETTINGS.maxCountId);
    setBackgroundId(DEFAULT_SETTINGS.backgroundId);
    setBlinkSpeedId(DEFAULT_SETTINGS.blinkSpeedId);
    setTrailOn(DEFAULT_SETTINGS.trailOn);
    setMoonOn(DEFAULT_SETTINGS.moonOn);
    setStarCountId(DEFAULT_SETTINGS.starCountId);
    setBlinkRandomOn(DEFAULT_SETTINGS.blinkRandomOn);
    setMoveSpeedId(DEFAULT_SETTINGS.moveSpeedId);
    setStarTwinkleOn(DEFAULT_SETTINGS.starTwinkleOn);
    setMoonSizeId(DEFAULT_SETTINGS.moonSizeId);
    setStarColorId(DEFAULT_SETTINGS.starColorId);
    setStarBrightnessId(DEFAULT_SETTINGS.starBrightnessId);
    setMoonColorId(DEFAULT_SETTINGS.moonColorId);
    saveSettings(DEFAULT_SETTINGS);
  };

  const handleClear = () => {
    setClearSignal((prev) => prev + 1);
    setCount(0);
  };

  return (
    <MantineProvider forceColorScheme="dark">
      <Box
        pos="relative"
        h="100dvh"
        style={{ overflow: 'hidden', background: BACKGROUNDS[backgroundId].pageBackground }}
      >
        <Box pos="absolute" inset={0}>
          <FireflyCanvas
            colorId={colorId}
            sizeId={sizeId}
            maxCount={FIREFLY_MAX_COUNTS[maxCountId].max}
            backgroundId={backgroundId}
            blinkSpeedId={blinkSpeedId}
            blinkRandomOn={blinkRandomOn}
            moveSpeedId={moveSpeedId}
            starTwinkleOn={starTwinkleOn}
            moonScale={MOON_SIZES[moonSizeId].scale}
            starColorId={starColorId}
            starBrightnessScale={STAR_BRIGHTNESSES[starBrightnessId].scale}
            moonColorId={moonColorId}
            trailOn={trailOn}
            moonOn={moonOn}
            starCount={STAR_COUNTS[starCountId].count}
            soundOn={soundOn}
            clearSignal={clearSignal}
            onCountChange={setCount}
            canvasRef={canvasRef}
          />
        </Box>
        <Box pos="absolute" top={0} left={0} right={0} p="md" style={{ pointerEvents: 'none' }}>
          <Group justify="space-between" align="flex-start">
            <Stack gap={0}>
              <Title order={1} size="h3" c="white">
                Firefly Lights
              </Title>
              <Text size="sm" c="dimmed">
                ヒカリのモリ
              </Text>
            </Stack>
            {/* コントロールの隙間ではキャンバスをなぞれるよう、操作部品だけポインターを受ける */}
            <Group gap="xs" wrap="wrap" justify="flex-end" style={{ pointerEvents: 'none' }}>
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={colorId}
                onChange={handleColorChange}
                aria-label="ホタルの イロ"
                data={FIREFLY_COLOR_MODE_IDS.map((id) => ({
                  label: id === 'auto' ? FIREFLY_AUTO_COLOR_LABEL : FIREFLY_COLORS[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={sizeId}
                onChange={handleSizeChange}
                aria-label="ホタルの オオキサ"
                data={FIREFLY_SIZE_IDS.map((id) => ({
                  label: FIREFLY_SIZES[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={maxCountId}
                onChange={handleMaxCountChange}
                aria-label="ホタルの カズ"
                data={FIREFLY_MAX_COUNT_IDS.map((id) => ({
                  label: FIREFLY_MAX_COUNTS[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={backgroundId}
                onChange={handleBackgroundChange}
                aria-label="ハイケイ"
                data={BACKGROUND_IDS.map((id) => ({
                  label: BACKGROUNDS[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={blinkSpeedId}
                onChange={handleBlinkSpeedChange}
                aria-label="ホタルの テンメツ"
                data={FIREFLY_BLINK_SPEED_IDS.map((id) => ({
                  label: FIREFLY_BLINK_SPEEDS[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={moveSpeedId}
                onChange={handleMoveSpeedChange}
                aria-label="ホタルの ウゴキ"
                data={FIREFLY_MOVE_SPEED_IDS.map((id) => ({
                  label: FIREFLY_MOVE_SPEEDS[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={starCountId}
                onChange={handleStarCountChange}
                aria-label="ホシの カズ"
                data={STAR_COUNT_IDS.map((id) => ({
                  label: STAR_COUNTS[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={moonSizeId}
                onChange={handleMoonSizeChange}
                aria-label="ツキの オオキサ"
                data={MOON_SIZE_IDS.map((id) => ({
                  label: MOON_SIZES[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={moonColorId}
                onChange={handleMoonColorChange}
                aria-label="ツキの イロ"
                data={MOON_COLOR_IDS.map((id) => ({
                  label: MOON_COLORS[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={starColorId}
                onChange={handleStarColorChange}
                aria-label="ホシの イロ"
                data={STAR_COLOR_IDS.map((id) => ({
                  label: STAR_COLORS[id].label,
                  value: id,
                }))}
              />
              <SegmentedControl
                size="sm"
                style={{ pointerEvents: 'auto' }}
                value={starBrightnessId}
                onChange={handleStarBrightnessChange}
                aria-label="ホシの アカルサ"
                data={STAR_BRIGHTNESS_IDS.map((id) => ({
                  label: STAR_BRIGHTNESSES[id].label,
                  value: id,
                }))}
              />
              <Button
                variant="default"
                size="sm"
                style={{ pointerEvents: 'auto' }}
                onClick={toggleSound}
                aria-pressed={soundOn}
                aria-label={soundOn ? 'サウンド：オン' : 'サウンド：オフ'}
              >
                {soundOn ? 'サウンド：オン' : 'サウンド：オフ'}
              </Button>
              <Button
                variant="default"
                size="sm"
                style={{ pointerEvents: 'auto' }}
                onClick={toggleTrail}
                aria-pressed={trailOn}
                aria-label={trailOn ? 'キセキ：オン' : 'キセキ：オフ'}
              >
                {trailOn ? 'キセキ：オン' : 'キセキ：オフ'}
              </Button>
              <Button
                variant="default"
                size="sm"
                style={{ pointerEvents: 'auto' }}
                onClick={toggleMoon}
                aria-pressed={moonOn}
                aria-label={moonOn ? 'ツキ：オン' : 'ツキ：オフ'}
              >
                {moonOn ? 'ツキ：オン' : 'ツキ：オフ'}
              </Button>
              <Button
                variant="default"
                size="sm"
                style={{ pointerEvents: 'auto' }}
                onClick={toggleBlinkRandom}
                aria-pressed={blinkRandomOn}
                aria-label={blinkRandomOn ? 'テンメツ ランダム：オン' : 'テンメツ ランダム：オフ'}
              >
                {blinkRandomOn ? 'テンメツ ランダム：オン' : 'テンメツ ランダム：オフ'}
              </Button>
              <Button
                variant="default"
                size="sm"
                style={{ pointerEvents: 'auto' }}
                onClick={toggleStarTwinkle}
                aria-pressed={starTwinkleOn}
                aria-label={starTwinkleOn ? 'ホシ マタタキ：オン' : 'ホシ マタタキ：オフ'}
              >
                {starTwinkleOn ? 'ホシ マタタキ：オン' : 'ホシ マタタキ：オフ'}
              </Button>
              <Button
                variant="default"
                size="sm"
                style={{ pointerEvents: 'auto' }}
                onClick={handleSaveImage}
                aria-label="ガゾウ ホゾン"
              >
                ガゾウ ホゾン
              </Button>
              <Button
                variant="default"
                size="sm"
                style={{ pointerEvents: 'auto' }}
                onClick={handleResetSettings}
                aria-label="セッテイ リセット"
              >
                セッテイ リセット
              </Button>
              <Button
                variant="default"
                size="sm"
                style={{ pointerEvents: 'auto' }}
                onClick={handleClear}
                aria-label="クリア"
              >
                クリア
              </Button>
            </Group>
          </Group>
        </Box>
        <Box pos="absolute" bottom={0} left={0} right={0} p="md" style={{ pointerEvents: 'none' }}>
          <Group justify="space-between" align="flex-end" wrap="wrap" gap="xs">
            <Text size="sm" c="dimmed">
              マウスや ゆびで なぞってみて
            </Text>
            <Text size="sm" c="dimmed">
              {`テンメツ シュウキ ${blinkPeriodLabel(blinkSpeedId, blinkRandomOn)}ビョウ`}
            </Text>
            <Text size="sm" c="dimmed" aria-live="polite">
              {`ホタル ${count} ヒキ`}
            </Text>
          </Group>
        </Box>
      </Box>
    </MantineProvider>
  );
}
