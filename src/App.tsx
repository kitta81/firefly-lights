import { useState } from 'react';
import { Box, Button, Group, MantineProvider, Stack, Text, Title } from '@mantine/core';
import { loadSettings, saveSettings } from './domain/storage';
import { FireflyCanvas } from './components/FireflyCanvas';

// ヒカリのモリ。画面をなぞるとホタルが舞うインタラクティブ作品。
// 表示ラベルには漢字を使わない（フォントの都合。pomodoro-timer と同じルール）。
export default function App() {
  const [soundOn, setSoundOn] = useState(() => loadSettings().soundOn);
  const [count, setCount] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    saveSettings({ soundOn: next });
  };

  const handleClear = () => {
    setClearSignal((prev) => prev + 1);
    setCount(0);
  };

  return (
    <MantineProvider forceColorScheme="dark">
      <Box pos="relative" h="100dvh" style={{ overflow: 'hidden', background: '#010604' }}>
        <Box pos="absolute" inset={0}>
          <FireflyCanvas soundOn={soundOn} clearSignal={clearSignal} onCountChange={setCount} />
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
            <Group gap="xs" style={{ pointerEvents: 'auto' }}>
              <Button
                variant="default"
                size="sm"
                onClick={toggleSound}
                aria-pressed={soundOn}
                aria-label={soundOn ? 'サウンド：オン' : 'サウンド：オフ'}
              >
                {soundOn ? 'サウンド：オン' : 'サウンド：オフ'}
              </Button>
              <Button variant="default" size="sm" onClick={handleClear} aria-label="クリア">
                クリア
              </Button>
            </Group>
          </Group>
        </Box>
        <Box pos="absolute" bottom={0} left={0} right={0} p="md" style={{ pointerEvents: 'none' }}>
          <Group justify="space-between" align="flex-end">
            <Text size="sm" c="dimmed">
              マウスや ゆびで なぞってみて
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
