import type { Action } from 'svelte/action';

export const stopPropagation: Action<HTMLElement> = (node) => {
	const handleClick = (e: MouseEvent) => e.stopPropagation();
	node.addEventListener('click', handleClick);
	return {
		destroy() {
			node.removeEventListener('click', handleClick);
		}
	};
};

