const OJ_LINK_REGEX = /\[\/([bjd])(\d+)\]/g;
const OJ_PROBLEM_URLS = {
	b: 'https://www.acmicpc.net/problem/',
	j: 'https://jungol.co.kr/problem/',
	d: 'https://doj.kr/ko/problems/',
};

function splitTextNode(value) {
	const parts = [];
	let lastIndex = 0;

	for (const match of value.matchAll(OJ_LINK_REGEX)) {
		const index = match.index ?? 0;
		const judge = match[1];
		const id = match[2];

		if (index > lastIndex) {
			parts.push({ type: 'text', value: value.slice(lastIndex, index) });
		}

		parts.push({
			type: 'link',
			url: `${OJ_PROBLEM_URLS[judge]}${id}`,
			children: [{ type: 'text', value: id }],
		});

		lastIndex = index + match[0].length;
	}

	if (lastIndex === 0) return null;

	if (lastIndex < value.length) {
		parts.push({ type: 'text', value: value.slice(lastIndex) });
	}

	return parts;
}

function walk(children) {
	if (!Array.isArray(children)) return;

	for (let index = 0; index < children.length; index++) {
		const child = children[index];

		if (child.type === 'text') {
			const replaced = splitTextNode(child.value);
			if (replaced) {
				children.splice(index, 1, ...replaced);
				index += replaced.length - 1;
			}
			continue;
		}

		if (child.type === 'link' || child.type === 'linkReference') continue;

		if (child.children) walk(child.children);
	}
}

export function remarkBojLink() {
	return (tree) => {
		walk(tree.children);
	};
}
