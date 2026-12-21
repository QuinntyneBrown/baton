import { Directive } from '@angular/core';

// Apply the documented classes to native hosts without introducing wrapper elements.

@Directive({ selector: 'details[batonAccordion]', host: { class: 'log' } })
export class BatonAccordion {}

@Directive({ selector: '[batonAlert]', host: { role: 'status', class: 'notice' } })
export class BatonAlert {}

@Directive({ selector: '[batonAvatar]', host: { role: 'img', class: 'avatar' } })
export class BatonAvatar {}

@Directive({ selector: '[batonBadge]', host: { class: 'status' } })
export class BatonBadge {}

@Directive({
  selector: 'nav[batonBreadcrumb]',
  host: { 'aria-label': 'Breadcrumb', class: 'cluster' },
})
export class BatonBreadcrumb {}

@Directive({ selector: '[batonButtonGroup]', host: { role: 'group', class: 'segmented' } })
export class BatonButtonGroup {}

@Directive({ selector: 'button[batonButton]', host: { type: 'button', class: 'btn' } })
export class BatonButton {}

@Directive({ selector: '[batonCard]', host: { class: 'panel' } })
export class BatonCard {}

@Directive({ selector: 'label[batonCheckbox]', host: { class: 'choice' } })
export class BatonCheckbox {}

@Directive({ selector: 'button[batonChip]', host: { type: 'button', class: 'chip' } })
export class BatonChip {}

@Directive({ selector: 'code[batonCodeBlock]', host: { class: 'inline-code' } })
export class BatonCodeBlock {}

@Directive({ selector: '[batonComposer]', host: { class: 'composer' } })
export class BatonComposer {}

@Directive({ selector: '[batonContainer]', host: { class: 'kit-container' } })
export class BatonContainer {}

@Directive({ selector: 'dl[batonDescriptionList]', host: { class: 'cluster' } })
export class BatonDescriptionList {}

@Directive({ selector: 'dialog[batonDialog]', host: { class: 'dialog__panel kit-dialog' } })
export class BatonDialog {}

@Directive({ selector: 'hr[batonDivider]', host: { class: 'rule' } })
export class BatonDivider {}

@Directive({ selector: '[batonEmptyState]', host: { class: 'empty' } })
export class BatonEmptyState {}

@Directive({ selector: '[batonErrorPage]', host: { role: 'alert', class: 'empty' } })
export class BatonErrorPage {}

@Directive({ selector: 'details[batonEventLog]', host: { class: 'log' } })
export class BatonEventLog {}

@Directive({ selector: 'footer[batonFooter]', host: { class: 'auth__foot' } })
export class BatonFooter {}

@Directive({ selector: '[batonFormField]', host: { class: 'field' } })
export class BatonFormField {}

@Directive({
  selector: 'form[batonFormLayout]',
  host: { novalidate: 'true', class: 'auth__fields' },
})
export class BatonFormLayout {}

@Directive({ selector: '[batonInlineMessage]', host: { role: 'alert', class: 'field__error' } })
export class BatonInlineMessage {}

@Directive({ selector: 'details[batonJobOptions]', host: { class: 'log' } })
export class BatonJobOptions {}

@Directive({ selector: '[batonJobRow]', host: { class: 'cluster' } })
export class BatonJobRow {}

@Directive({ selector: '[batonJobThread]', host: { class: 'thread' } })
export class BatonJobThread {}

@Directive({ selector: 'a[batonLink]', host: { class: 'text-strong' } })
export class BatonLink {}

@Directive({ selector: 'ul[batonList]', host: { class: 'stack' } })
export class BatonList {}

@Directive({
  selector: 'button[batonMenu]',
  host: { 'aria-haspopup': 'menu', type: 'button', class: 'btn' },
})
export class BatonMenu {}

@Directive({ selector: '[batonNumberStepper]', host: { role: 'group', class: 'stepper' } })
export class BatonNumberStepper {}

@Directive({
  selector: 'nav[batonPagination]',
  host: { 'aria-label': 'Pagination', class: 'cluster' },
})
export class BatonPagination {}

@Directive({ selector: 'progress[batonProgressBar]', host: { max: '100' } })
export class BatonProgressBar {}

@Directive({ selector: 'fieldset[batonRadioGroup]', host: { class: 'panel' } })
export class BatonRadioGroup {}

@Directive({ selector: 'select[batonSelect]', host: { class: 'input' } })
export class BatonSelect {}

@Directive({ selector: 'nav[batonSidebar]', host: { 'aria-label': 'Workspace', class: 'sidebar' } })
export class BatonSidebar {}

@Directive({ selector: '[batonSkeleton]', host: { 'aria-hidden': 'true', class: 'skeleton' } })
export class BatonSkeleton {}

@Directive({ selector: 'a[batonSkipLink]', host: { href: '#main', class: 'skip-link' } })
export class BatonSkipLink {}

@Directive({
  selector: '[batonSpinner]',
  host: { 'aria-hidden': 'true', class: 'kit-spinner spin' },
})
export class BatonSpinner {}

@Directive({ selector: 'button[batonStarter]', host: { type: 'button', class: 'starter' } })
export class BatonStarter {}

@Directive({
  selector: 'button[batonSwitch]',
  host: { role: 'switch', type: 'button', class: 'switch' },
})
export class BatonSwitch {}

@Directive({ selector: 'table[batonTable]', host: { class: 'kit-table' } })
export class BatonTable {}

@Directive({ selector: '[batonTabs]', host: { role: 'tablist', class: 'tabs' } })
export class BatonTabs {}

@Directive({ selector: 'input[batonTextField]', host: { class: 'input' } })
export class BatonTextField {}

@Directive({ selector: 'textarea[batonTextarea]', host: { class: 'input' } })
export class BatonTextarea {}

@Directive({ selector: '[batonToast]', host: { role: 'status', class: 'toast' } })
export class BatonToast {}

@Directive({ selector: '[batonTooltip]', host: { class: 'help-tip' } })
export class BatonTooltip {}

@Directive({ selector: 'header[batonTopBar]', host: { class: 'appbar' } })
export class BatonTopBar {}

@Directive({ selector: '[batonVoiceBar]', host: { class: 'voicebar' } })
export class BatonVoiceBar {}
