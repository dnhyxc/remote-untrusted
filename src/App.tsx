import { useEffect, useState } from 'react';
import { NavigationProvider } from '@/router/NavigationContext';
import { AppRouter } from '@/router/AppRouter';
import {
	connectIframeHost,
	type ConnectedBridge,
	type HostIframeAppearance,
} from './iframeHostClient';
import type { HostBridgeProps } from '@/types/host';
import '@/styles.css';

const PLUGIN_ID = 'untrustedDemo';

/**
 * untrusted embed：对齐 remote-react-shadcn UI。
 * 主题靠本地 .dark；强调色靠 Host appearance 注入 --brand-accent*。
 */
export default function App() {
	const embedded = typeof window !== 'undefined' && window.parent !== window;
	const [bridge, setBridge] = useState<HostBridgeProps | null>(null);
	const [theme, setTheme] = useState<'light' | 'dark'>('light');
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!embedded) return;
		let cancelled = false;
		void connectIframeHost(PLUGIN_ID)
			.then((b: ConnectedBridge) => {
				if (cancelled) return;
				setBridge(b);
				setTheme(b.appearance?.theme ?? b.api.theme);
				b.onAppearanceChange((appearance: HostIframeAppearance) => {
					setTheme(appearance.theme);
					setBridge((prev) =>
						prev
							? {
									...prev,
									api: { ...prev.api, theme: appearance.theme },
								}
							: prev,
					);
				});
			})
			.catch((e) => {
				if (!cancelled) {
					setError(e instanceof Error ? e.message : String(e));
				}
			});
		return () => {
			cancelled = true;
		};
	}, [embedded]);

	if (!embedded) {
		return (
			<NavigationProvider initialPath="/home">
				<AppRouter />
			</NavigationProvider>
		);
	}

	if (error) {
		return (
			<div className="text-destructive box-border h-full p-5.5 text-sm">
				握手失败：{error}
			</div>
		);
	}

	if (!bridge) {
		return (
			<div className="text-muted-foreground box-border h-full p-5.5 text-sm">
				正在连接 Host…
			</div>
		);
	}

	return (
		<div className="h-full min-h-0 w-full" data-theme={theme}>
			<div className={theme === 'dark' ? 'dark h-full' : 'h-full'}>
				<NavigationProvider initialPath="/info">
					<AppRouter bridge={bridge} />
				</NavigationProvider>
			</div>
		</div>
	);
}
