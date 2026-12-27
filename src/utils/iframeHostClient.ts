/** Host ↔ untrusted iframe 协议客户端（与 federation-kit attachIframeBridge 对齐） */

import type { HostBridgeProps } from '@/types/host';
import {
	applyHostAppearance,
	type HostIframeAppearance,
} from './applyHostAppearance';

export type { HostIframeAppearance } from './applyHostAppearance';
export { applyHostAppearance } from './applyHostAppearance';

const CHANNEL = 'dnhyxc-mf-iframe';
const PLUGIN_ID = 'untrustedDemo';

type HostLocale = 'zh-CN' | 'en-US';

type RpcResult =
	| { channel: string; type: 'rpc-result'; id: string; ok: true; value: unknown }
	| {
			channel: string;
			type: 'rpc-result';
			id: string;
			ok: false;
			error: string;
	  };

const pending = new Map<
	string,
	{ resolve: (v: unknown) => void; reject: (e: Error) => void }
>();
const channelHandlers = new Map<string, Set<(data?: unknown) => void>>();
const channelAskHandlers = new Map<
	string,
	(data?: unknown) => unknown | Promise<unknown>
>();
const channelSnapshots = new Map<string, unknown>();

type ChannelOpts = { to?: string; timeoutMs?: number; scope?: 'plugin' };

function channelKey(name: string, opts?: ChannelOpts) {
	return opts?.scope === 'plugin' ? `plugin:${name}` : name;
}

function incomingChannelKey(name: string, scope: unknown) {
	return scope === 'plugin' ? `plugin:${name}` : name;
}

function post(msg: unknown) {
	window.parent.postMessage(msg, '*');
}

function rpc<T = unknown>(method: string, ...args: unknown[]): Promise<T> {
	const id = `rpc-${Date.now()}-${Math.random().toString(36).slice(2)}`;
	return new Promise<T>((resolve, reject) => {
		pending.set(id, {
			resolve: (v) => resolve(v as T),
			reject,
		});
		post({ channel: CHANNEL, type: 'rpc', id, method, args });
	});
}

export type ConnectedBridge = HostBridgeProps & {
	onLocaleChange: (fn: (locale: HostLocale) => void) => void;
	onAppearanceChange: (fn: (appearance: HostIframeAppearance) => void) => void;
	appearance?: HostIframeAppearance;
	/** 卸监听 / 停 ready 轮询；Strict Mode / 卸载时必须调 */
	disconnect: () => void;
};

function buildBridge(
	init: Record<string, unknown>,
	onLocaleChange: (fn: (locale: HostLocale) => void) => void,
	onAppearanceChange: (fn: (appearance: HostIframeAppearance) => void) => void,
	disconnect: () => void,
	appearance?: HostIframeAppearance,
): ConnectedBridge {
	const plugin = (init.plugin as HostBridgeProps['plugin']) ?? {
		id: PLUGIN_ID,
		version: '1.0.0',
		routePath: '/untrusted-demo',
	};
	const theme =
		appearance?.theme ?? (init.theme as 'light' | 'dark') ?? 'light';

	return {
		api: {
			theme,
			locale: (init.locale as HostLocale) || 'zh-CN',
			navigate: () => undefined,
			event: {
				on: () => undefined,
				off: () => undefined,
				emit: () => undefined,
			},
			channel: {
				get: (name, opts) => channelSnapshots.get(channelKey(name, opts)),
				set: (name, payload, opts) => rpc('channel.set', name, payload, opts),
				on: (name, handler, opts) => {
					const key = channelKey(name, opts);
					let set = channelHandlers.get(key);
					if (!set) {
						set = new Set();
						channelHandlers.set(key, set);
						void rpc('channel.on', name, opts);
					}
					set.add(handler);
					return () => {
						set.delete(handler);
						if (set.size > 0) return;
						channelHandlers.delete(key);
						void rpc('channel.off', name, opts);
					};
				},
				off: (name, handler, opts) => {
					const key = channelKey(name, opts);
					const set = channelHandlers.get(key);
					if (!set) return;
					set.delete(handler);
					if (set.size > 0) return;
					channelHandlers.delete(key);
					void rpc('channel.off', name, opts);
				},
				request: (name, payload, opts) =>
					rpc('channel.request', name, payload, opts),
				handle: (name, handler, opts) => {
					const key = channelKey(name, opts);
					channelAskHandlers.set(key, handler);
					void rpc('channel.handle', name, opts);
					return () => {
						channelAskHandlers.delete(key);
						void rpc('channel.unhandle', name, opts);
					};
				},
			},
			ui: {
				showToast: (o) => {
					void rpc('ui.showToast', o);
				},
			},
		},
		plugin,
		appearance,
		onLocaleChange,
		onAppearanceChange,
		disconnect,
	};
}

export type ConnectIframeHostOptions = {
	signal?: AbortSignal;
};

/** 握手 Host：ready → init；之后可用 bridge.api.ui.showToast（RPC） */
export function connectIframeHost(
	pluginId = PLUGIN_ID,
	opts?: ConnectIframeHostOptions,
): Promise<ConnectedBridge> {
	return new Promise((resolve, reject) => {
		let settled = false;
		let localeHandler: ((locale: HostLocale) => void) | undefined;
		let appearanceHandler:
			| ((appearance: HostIframeAppearance) => void)
			| undefined;
		const setLocaleHandler = (fn: (locale: HostLocale) => void) => {
			localeHandler = fn;
		};
		const setAppearanceHandler = (
			fn: (appearance: HostIframeAppearance) => void,
		) => {
			appearanceHandler = fn;
		};

		const disconnect = () => {
			window.clearInterval(timer);
			window.removeEventListener('message', onMessage);
			opts?.signal?.removeEventListener('abort', onAbort);
		};

		const fail = (err: Error) => {
			if (settled) return;
			settled = true;
			disconnect();
			reject(err);
		};

		const onAbort = () => {
			fail(new Error('iframe host handshake aborted'));
		};

		const onMessage = (ev: MessageEvent) => {
			const data = ev.data as Record<string, unknown>;
			if (!data || data.channel !== CHANNEL) return;

			if (data.type === 'init') {
				window.clearInterval(timer);
				const appearance = data.appearance as
					| HostIframeAppearance
					| undefined;
				const theme =
					appearance?.theme ?? (data.theme as 'light' | 'dark') ?? 'light';
				const next: HostIframeAppearance = appearance ?? {
					theme,
					cssVars: {},
				};
				if (!appearance) {
					next.theme = theme;
				}
				applyHostAppearance(next);
				// 握手完成：停 ready；保留 listener 收 locale / appearance / rpc-result
				if (settled) return;
				settled = true;
				opts?.signal?.removeEventListener('abort', onAbort);
				resolve(
					buildBridge(
						data,
						setLocaleHandler,
						setAppearanceHandler,
						disconnect,
						next,
					),
				);
				return;
			}

			if (data.type === 'locale') {
				localeHandler?.(data.locale as HostLocale);
				return;
			}

			if (data.type === 'appearance') {
				const appearance = data.appearance as HostIframeAppearance;
				if (appearance && applyHostAppearance(appearance)) {
					appearanceHandler?.(appearance);
				}
				return;
			}

			if (data.type === 'channel' && typeof data.name === 'string') {
				const envelope = data.data as { data?: unknown };
				const key = incomingChannelKey(data.name, data.scope);
				channelSnapshots.set(key, envelope?.data);
				const set = channelHandlers.get(key);
				if (!set) return;
				for (const handler of set) handler(data.data);
				return;
			}

			if (data.type === 'channel-ask' && typeof data.name === 'string') {
				const handler = channelAskHandlers.get(
					incomingChannelKey(data.name, data.scope),
				);
				const askId = typeof data.id === 'string' ? data.id : '';
				void Promise.resolve()
					.then(() => handler?.(data.data))
					.then((value) => {
						void rpc('channel.reply', askId, true, value);
					})
					.catch((e) => {
						void rpc(
							'channel.reply',
							askId,
							false,
							e instanceof Error ? e.message : String(e),
						);
					});
				return;
			}

			if (data.type === 'rpc-result') {
				const result = data as unknown as RpcResult;
				const p = pending.get(result.id);
				if (!p) return;
				pending.delete(result.id);
				if (result.ok) p.resolve(result.value);
				else p.reject(new Error(result.error));
			}
		};

		window.addEventListener('message', onMessage);
		if (opts?.signal) {
			if (opts.signal.aborted) {
				onAbort();
				return;
			}
			opts.signal.addEventListener('abort', onAbort);
		}

		let attempts = 0;
		const timer = window.setInterval(() => {
			if (settled) {
				window.clearInterval(timer);
				return;
			}
			attempts += 1;
			post({ channel: CHANNEL, type: 'ready', pluginId });
			if (attempts > 25) {
				fail(new Error('iframe host handshake timeout'));
			}
		}, 400);
		post({ channel: CHANNEL, type: 'ready', pluginId });
	});
}
