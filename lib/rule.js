// @ts-check

const stylelint = require('stylelint')
const { order } = require('./order.js')
const { ruleName } = require('./ruleName.js')
const { messages } = require('./messages.js')
const { defineRule } = require('./defineRule.js')

const propertiesOrderRulePromise = import('stylelint-order').then(
	stylelintOrder => stylelintOrder.default.find(
		plugin => plugin.ruleName === 'order/properties-order'
	).rule
)

function addGroupComments(root) {
	root.walkDecls(decl => {
		const previous = decl.prev()

		if (previous?.type === 'comment') return

		if (/** @type {{ name?: string }} */ (decl.parent)?.name === 'font-face') return

		let group = order.find(
			group => group.properties.includes(decl.prop.toLowerCase())
		)

		if (!group || group.groupName === 'Display') return

		const before = decl.raws?.before || ''

		if (
			before.startsWith('\n\n') ||
			(
				!previous &&
				before.startsWith('\n')
			)
		) {
			const [ indent ] = decl.raws.before?.match(/\t+$/) || [ '' ]

			if (previous) {
				decl.raws.before = decl.raws.before?.slice(1)
			}

			decl.before(`\n${previous ? '\n' : ''}${indent}/* ${group.groupName} */`)
		}
	})
}

exports.rule = defineRule(ruleName, (primaryOption, _secondaryOptions, context) => {
	context = Object(context)

	return async function (root, result) {
		const propertiesOrderRule = await propertiesOrderRulePromise

		const validOptions = stylelint.utils.validateOptions(result, ruleName, {
			actual: primaryOption,
			possible: ['always', true, 'never', false],
		})

		if (!primaryOption || !validOptions) {
			return
		}

		result.stylelint.ruleSeverities['order/properties-order'] = 'warning'

		// stylelint-order reports under its own rule name, so expose it while running.
		const orderRuleName = 'order/properties-order'
		const previousRuleSettings = result.stylelint.config.rules[orderRuleName]
		const previousRuleMetadata = result.stylelint.ruleMetadata[orderRuleName]

		result.stylelint.config.rules[orderRuleName] = [true, {}]
		result.stylelint.ruleMetadata[orderRuleName] = propertiesOrderRule.meta || { fixable: true }

		const originalReport = stylelint.utils.report

		stylelint.utils.report = problem => {
			const fix = problem.fix

			if (typeof fix !== 'function') return originalReport(problem)

			return originalReport({
				...problem,
				fix: () => {
					fix()

					if (problem.node?.parent) addGroupComments(problem.node.parent)
				},
			})
		}

		try {
			propertiesOrderRule(
				order,
				{
					unspecified: 'bottomAlphabetical',
					emptyLineBeforeUnspecified: 'always',
				},
				context
			)(root, result)
		} finally {
			stylelint.utils.report = originalReport

			if (previousRuleSettings === undefined) {
				delete result.stylelint.config.rules[orderRuleName]
			} else {
				result.stylelint.config.rules[orderRuleName] = previousRuleSettings
			}

			if (previousRuleMetadata === undefined) {
				delete result.stylelint.ruleMetadata[orderRuleName]
			} else {
				result.stylelint.ruleMetadata[orderRuleName] = previousRuleMetadata
			}
		}
	}
}, messages)

exports.rule.rule.meta = {
	fixable: true,
	url: 'https://github.com/csstools/stylelint-devtool-prop-order',
}
