import { FlaskConical, ChevronRight, Zap, Puzzle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigation } from '@/router/NavigationContext';

export default function HomePage() {
	const { navigate } = useNavigation();

	return (
		<div className="flex h-full min-h-0 flex-col items-start justify-center gap-4 bg-theme-background p-8 text-textcolor">
			<div className="flex items-center gap-2 text-teal-500">
				<FlaskConical className="size-6" />
				<span className="text-sm font-medium">
					React + shadcn/ui · untrusted iframe
				</span>
			</div>
			<h1 className="text-2xl font-semibold">
				未信任沙箱 · 悬浮层实验室
			</h1>
			<p className="max-w-xl text-sm text-muted-foreground">
				独立预览端口
				<code className="text-teal-500">9012</code>
				。嵌入 Host 时由 <code className="text-teal-500">iframeUrl</code>{' '}
				加载本页（无 MF）。功能对齐{' '}
				<code className="text-teal-500">remote-react-shadcn</code>。
			</p>

			<div className="mt-2 flex flex-wrap gap-3">
				<Button
					onClick={() => navigate('/info')}
					className="bg-teal-500 text-white hover:bg-teal-600"
				>
					<Zap className="size-4" />
					打开说明页
				</Button>
				<Button variant="outline" onClick={() => navigate('/plugin')}>
					<Puzzle className="size-4" />
					打开插件页
					<ChevronRight className="size-4" />
				</Button>
				<Button
					variant="outline"
					onClick={() => navigate('/plugin/detail')}
				>
					<ChevronRight className="size-4" />
					插件详情页
				</Button>
			</div>
		</div>
	);
}
