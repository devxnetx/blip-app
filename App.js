import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapScreen from './src/screens/MapScreen';
import { reportCrash } from './src/api';
import { deviceId } from './src/device';
import { ThemeProvider, useTheme } from './src/theme';

const reportedCrashes = new Set();

function watchCrashes() {
  const handler = global.ErrorUtils?.getGlobalHandler?.();
  global.ErrorUtils?.setGlobalHandler?.((error, isFatal) => {
    const message = error?.message || 'Unknown crash';
    const stack = error?.stack || '';
    const key = `${message}\n${stack}`;
    if (!reportedCrashes.has(key)) {
      reportedCrashes.add(key);
      deviceId()
        .then((device) => reportCrash({
          message,
          stack,
          fatal: Boolean(isFatal),
          platform: Platform.OS,
          device,
        }))
        .catch(() => {});
    }
    if (typeof handler === 'function') {
      handler(error, isFatal);
    }
  });
}

watchCrashes();

function ThemedStatusBar() {
  const { dark } = useTheme();
  return <StatusBar style={dark ? 'light' : 'dark'} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <ThemedStatusBar />
        <MapScreen />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
