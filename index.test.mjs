import { testRule } from 'stylelint-test-rule-node';

const ruleName = 'csstools/devtool-prop-order';

const orderMessage = (property, before, group) => `Expected "${property}" to come before "${before}" in group "${group}" (order/properties-order)`;
const emptyLineMessage = (property) => `Expected an empty line before property "${property}" (order/properties-order)`;

testRule({
	plugins: ['./stylelint-devtool-prop-order.js'],
	ruleName,
	config: true,
	fix: true,
	reject: [
		{
			code: `:root {
	--SystemType: systsem-ui;
	--SystemMonoType: ui-monospace;

	cursor: default;
	line-height: 1.5;
	overflow-wrap: break-word;
	-moz-tab-size: 4;
	tab-size: 4;
	-webkit-tap-highlight-color: transparent;
	-webkit-text-size-adjust: 100%;
}`,
			fixed: `:root {
	--SystemType: systsem-ui;
	--SystemMonoType: ui-monospace;
	line-height: 1.5;
	-moz-tab-size: 4;
	tab-size: 4;
	-webkit-text-size-adjust: 100%;

	/* Appearance */
	cursor: default;
	-webkit-tap-highlight-color: transparent;

	overflow-wrap: break-word;
}`,
			description: 'reset styles',
			warnings: [
				{ message: orderMessage('line-height', 'cursor', 'Text') },
				{ message: orderMessage('-moz-tab-size', 'overflow-wrap', 'Text') },
				{ message: orderMessage('-webkit-text-size-adjust', '-webkit-tap-highlight-color', 'Text') },
				{ message: emptyLineMessage('line-height') },
				{ message: emptyLineMessage('overflow-wrap') },
				{ message: emptyLineMessage('-moz-tab-size') },
				{ message: emptyLineMessage('-webkit-tap-highlight-color') },
				{ message: emptyLineMessage('-webkit-text-size-adjust') },
			],
		},
		{
			code: '.foo {\n\tcolor: red;\n\tmargin: 0;\n\tdisplay: block;\n}',
			fixed: '.foo {\n\tdisplay: block;\n\n\t/* Layout */\n\tmargin: 0;\n\n\t/* Appearance */\n\tcolor: red;\n}',
			description: 'property order',
			warnings: [
				{ message: orderMessage('margin', 'color', 'Layout') },
				{ message: orderMessage('display', 'margin', 'Display') },
				{ message: emptyLineMessage('margin') },
				{ message: emptyLineMessage('display') },
			],
		},
	],
});
