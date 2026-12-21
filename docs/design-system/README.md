# Baton design system

Open the [library](index.html). Load [tokens](tokens/tokens.css) before [components](assets/components.css). The [DTCG export](tokens/tokens.json) carries theme overrides. [Contrast pairs](tokens/contrast-pairs.json) define the test matrix. Examples are local specimens. Product actions require application handlers.

## Foundations

| Page | Covers |
|---|---|
| [Color](foundations/color.html) | Night and Ink frame the work. Paper carries the text. Brass marks the next action and the running job. |
| [Typography](foundations/typography.html) | Inter carries prompts and replies. JetBrains Mono distinguishes IDs, elapsed time and event output. |
| [Spacing](foundations/spacing.html) | Count in steps of four pixels. Keep labels closer to their controls than to the preceding field. |
| [Layout](foundations/layout.html) | Give the conversation a readable column and the jobs list room for comparison. |
| [Elevation](foundations/elevation.html) | Move from canvas to surface to raised as a message needs more attention. |
| [Shape](foundations/shape.html) | Use tight corners for code and tags, soft corners for panels and full rounding for status pills. |
| [Motion](foundations/motion.html) | A short transition confirms input. Longer motion belongs to ongoing work. |
| [Iconography](foundations/iconography.html) | Draw controls on a 24-unit grid with rounded two-unit strokes in currentColor. |
| [Theming](foundations/theming.html) | Apply the theme to the document or a local preview. Keep the meaning of every role stable. |
| [Responsive](foundations/responsive.html) | Start with one reading column. Restore secondary information when the content has space. |
| [Accessibility](foundations/accessibility.html) | Use these WCAG 2.2 AA acceptance criteria for every new flow. |
| [Content](foundations/content.html) | Lead with the job or the next action. Keep technical details available in the log. |

## Components

| Component | Variants | States | Source context |
|---|---|---|---|
| [Button](components/button.html) | Primary, Secondary, Ghost, Link, Danger, Danger outline, Success, Leading icon, Trailing icon, Icon only, Block | Default, Hover, Focus, Active, Disabled, Busy, Pressed, Expanded | [Mock](../mocks/pages/connect/default.html) |
| [Button group](components/button-group.html) | Segmented, Toolbar | Default, Hover, Focus, Active, Disabled, Pressed | [Mock](../mocks/pages/new-job/options.html) |
| [Link](components/link.html) | Inline, Standalone, External | Default, Hover, Focus, Active, Disabled, Visited | [Mock](../mocks/pages/jobs/default.html) |
| [Menu](components/menu.html) | Icons, Shortcuts, Sections, Danger, Checkable | Default, Hover, Focus, Active, Disabled, Open, Checked | [Mock](../mocks/pages/connection/default.html) |
| [Text field](components/text-field.html) | Text, Email, Password, Number, Search, Prefix, Suffix, Icon, Counter | Default, Hover, Focus, Active, Disabled, Invalid, Readonly, Required | [Mock](../mocks/pages/connect/invalid.html) |
| [Textarea](components/textarea.html) | Auto grow, Counter | Default, Hover, Focus, Active, Disabled, Invalid, Readonly, Required | [Mock](../mocks/pages/new-job/invalid.html) |
| [Select](components/select.html) | Native, Placeholder | Default, Hover, Focus, Active, Disabled, Invalid, Required | [Mock](../mocks/pages/new-job/options.html) |
| [Checkbox](components/checkbox.html) | Single, Group, Description | Default, Hover, Focus, Active, Disabled, Checked, Mixed, Invalid | [Mock](../mocks/pages/new-job/options.html) |
| [Radio group](components/radio-group.html) | Vertical, Horizontal, Card | Default, Hover, Focus, Active, Disabled, Checked, Invalid | [Mock](../mocks/pages/new-job/options.html) |
| [Switch](components/switch.html) | Left label, Right label, Description | Default, Hover, Focus, Active, Disabled, On | [Mock](../mocks/pages/connection/default.html) |
| [Number stepper](components/number-stepper.html) | Attempts, Minutes | Default, Hover, Focus, Active, Disabled, Minimum, Maximum | [Mock](../mocks/pages/new-job/options.html) |
| [Form field](components/form-field.html) | Hint, Counter, Error | Default, Hover, Focus, Active, Disabled, Invalid, Readonly | [Mock](../mocks/pages/connect/invalid.html) |
| [Form layout](components/form-layout.html) | Single, Two columns, Inline, Actions, Summary | Default, Hover, Focus, Active, Disabled, Submitting, Invalid | [Mock](../mocks/pages/connect/submitting.html) |
| [Top bar](components/top-bar.html) | Search, Actions, Tabs, Compact | Default, Hover, Focus, Active, Disabled, Expanded | [Mock](../mocks/pages/jobs/default.html) |
| [Sidebar](components/sidebar.html) | Grouped, Collapsible, Badges, Icons | Default, Hover, Focus, Active, Disabled, Current, Expanded | [Mock](../mocks/pages/job/default.html) |
| [Tabs](components/tabs.html) | Underline, Pill, Counts, Scrollable | Default, Hover, Focus, Active, Disabled, Selected | [Mock](../mocks/pages/jobs/filtered.html) |
| [Breadcrumb](components/breadcrumb.html) | Full, Collapsed | Default, Hover, Focus, Active, Disabled, Current | [Mock](../mocks/pages/job/default.html) |
| [Pagination](components/pagination.html) | Numbered, Simple, Page size | Default, Hover, Focus, Active, Disabled, Current | [Mock](../mocks/pages/jobs/default.html) |
| [Skip link](components/skip-link.html) | Skip to content | Default, Hover, Focus, Active, Disabled | [Mock](../mocks/pages/jobs/default.html) |
| [Card](components/card.html) | Default, Interactive, Header and footer, Media, Selected | Default, Hover, Focus, Active, Disabled, Selected | [Mock](../mocks/pages/job/blocked.html) |
| [Accordion](components/accordion.html) | Single, Multiple, Icon | Default, Hover, Focus, Active, Disabled, Open | [Mock](../mocks/pages/job/default.html) |
| [Dialog](components/dialog.html) | Default, Destructive, Form, Scrollable, Sheet | Default, Hover, Focus, Active, Disabled, Open, Busy, Invalid, Failed | [Mock](../mocks/dialogs/cancel-job/default.html) |
| [Tooltip](components/tooltip.html) | Text, Shortcut | Default, Hover, Focus, Active, Disabled, Visible | [Mock](../mocks/pages/new-job/default.html) |
| [Divider](components/divider.html) | Horizontal, Vertical, Label | Default | [Mock](../mocks/pages/connection/default.html) |
| [Container](components/container.html) | Container, Grid, Stack, Cluster | Default | [Mock](../mocks/pages/jobs/default.html) |
| [Table](components/table.html) | Default, Dense, Sortable, Selectable, Actions, Sticky, Expandable, Responsive | Default, Hover, Focus, Active, Disabled, Loading, Empty, Error, Selected | [Mock](../mocks/pages/jobs/default.html) |
| [List](components/list.html) | Simple, Two line, Icon, Interactive, Dividers | Default, Hover, Focus, Active, Disabled, Selected | [Mock](../mocks/pages/jobs/default.html) |
| [Description list](components/description-list.html) | Horizontal, Vertical | Default | [Mock](../mocks/pages/connection/default.html) |
| [Avatar](components/avatar.html) | Image, Initials, Icon, Group, Status | Default | [Mock](../mocks/pages/connection/default.html) |
| [Badge](components/badge.html) | Running, Queued, Blocked, Succeeded, Failed, Cancelled, Connected, Unreachable, Neutral, Info, Success, Warning, Danger, Solid, Count | Default | [Mock](../mocks/pages/jobs/default.html) |
| [Chip](components/chip.html) | Filter, Removable, Static, Options | Default, Hover, Focus, Active, Disabled, Selected, Expanded | [Mock](../mocks/pages/new-job/options.html) |
| [Code block](components/code-block.html) | Inline, Block | Default, Hover, Focus, Active, Disabled, Copied | [Mock](../mocks/pages/job/succeeded-json.html) |
| [Event log](components/event-log.html) | Collapsed, Live, Failure | Default, Hover, Focus, Active, Disabled, Open | [Mock](../mocks/pages/job/default.html) |
| [Toast](components/toast.html) | Info, Success, Warning, Danger, Action, Stacked | Default, Hover, Focus, Active, Disabled, Leaving | [Mock](../mocks/notifications/job-toast/stacked.html) |
| [Alert](components/alert.html) | Info, Success, Warning, Danger, Banner, Actions, Dismissible | Default, Hover, Focus, Active, Disabled | [Mock](../mocks/notifications/connection-banner/danger.html) |
| [Inline message](components/inline-message.html) | Hint, Error, Success | Default | [Mock](../mocks/pages/connect/invalid.html) |
| [Progress bar](components/progress-bar.html) | Determinate, Indeterminate, Label, Success, Danger | Default | [Mock](../mocks/pages/job/default.html) |
| [Spinner](components/spinner.html) | Inline, With text | Default | [Mock](../mocks/pages/connect/submitting.html) |
| [Skeleton](components/skeleton.html) | Text, Title, Circle, Rectangle, Card, Row | Default | [Mock](../mocks/pages/jobs/loading.html) |
| [Empty state](components/empty-state.html) | First run, No results, Permission, Error | Default, Hover, Focus, Active, Disabled | [Mock](../mocks/pages/jobs/no-results.html) |
| [Error page](components/error-page.html) | 404, 403, 500, Offline, Maintenance | Default, Hover, Focus, Active, Disabled | [Mock](../mocks/pages/not-found/default.html) |
| [Composer](components/composer.html) | New job, Follow-up, Options, Dictation | Default, Hover, Focus, Active, Disabled, Busy, Invalid, Listening | [Mock](../mocks/pages/new-job/dictating.html) |
| [Voice bar](components/voice-bar.html) | Listening, Blocked, Unavailable | Default, Hover, Focus, Active, Disabled, Listening | [Mock](../mocks/pages/new-job/mic-blocked.html) |
| [Job options](components/job-options.html) | Basic, Advanced | Default, Hover, Focus, Active, Disabled, Open, Invalid | [Mock](../mocks/pages/new-job/options.html) |
| [Job thread](components/job-thread.html) | Prompt, Reply, Dependency, Output | Default | [Mock](../mocks/pages/job/blocked.html) |
| [Job row](components/job-row.html) | Running, Queued, Blocked, Failed | Default, Hover, Focus, Active, Disabled, Current | [Mock](../mocks/pages/jobs/default.html) |
| [Starter](components/starter.html) | Review, Implement, Test | Default, Hover, Focus, Active, Disabled | [Mock](../mocks/pages/new-job/default.html) |
| [Brand mark](components/brand-mark.html) | Mark, Wordmark, Tile | Default | [Mock](../mocks/pages/brand/default.html) |
| [Footer](components/footer.html) | Simple, Account | Default, Hover, Focus, Active, Disabled | [Mock](../mocks/pages/connection/default.html) |

## Patterns

| Page | Covers |
|---|---|
| [Forms](patterns/forms.html) | Connect a client or change a server address. |
| [Feedback and loading](patterns/feedback.html) | Show the effect of an action while Tutti responds. |
| [Empty and error states](patterns/empty-states.html) | Help people recover when a list has no usable rows. |
| [Navigation and page structure](patterns/navigation.html) | Move between job history and a single conversation. |
| [Dialogs and overlays](patterns/dialogs.html) | Confirm an interruption that could discard running work. |
| [Data tables and lists](patterns/tables.html) | Compare jobs or act on several results. |
| [Notifications](patterns/notifications.html) | Report background work without interrupting a draft. |
| [Content and tone](patterns/content.html) | Explain job state in language the client can act on. |

## Drift found in the mocks

| Source | Observation | Resolution |
|---|---|---|
| Jobs, thread and status metadata | Subtle text lost contrast on hover and raised backgrounds. | Light Stone becomes #615b54 for subtle text and cancelled dots. Dark #8f897f becomes #a09a91. Remove secondary opacity on host names, key hints and brand notes. |
| Connect, settings, composer | Control edges had little separation from a raised surface. | Light #8f897f becomes #79736b. Dark #67626b becomes #817b85. Add offset focus rings for fields and the composer. |
| Cancel job and failed jobs | Dark danger text needed more headroom on status fills. | #f2674f becomes #fa8069. Use an underline on destructive hover to preserve the foreground. |
| Connection, job progress and dictation | Paper on Brass and Brass on pale surfaces obscure the thumb and progress marks. | Use canvas on the muted or accent track and foreground Brass for progress, bars and selected tab edges. Preserve Brass fill for primary buttons. |
| Prompt, logs, tags | 11px metadata and 13px local labels competed with the type scale. | Set 12px minimum and use 14px for intermediate labels. Keep 15px prompts. |
| Shared kit | Half steps of 2, 6, 10 and 14px mixed with 4px spacing. | Alias to 4, 8, 12 and 16px. Set the lockup gap and 3px bars to 4px. Preserve optical strokes, icon sizes, clipping offsets and the 2px focus offset. Small rows may be taller. |
| Job options, lists and shell | Different column widths and page insets serve different reading tasks. | Retain the 640, 768 and 1024px changes and the 24px application inset. Document 1280 and 1536px as grid guidance. Keep literal media thresholds because CSS custom properties cannot drive media queries. |
| Gallery and all mock routes | Two independent source stylesheets would drift. | The mock assets import the shared files. Keep both sibling directories together. Mocks and catalog open dark. Unforced consumers follow the OS. The brand page records the original palette. |
| Catalog extensions | The screens do not show every reusable control or every state. | Menu, checkbox, radio group, breadcrumb, semantic table and tooltip are companion examples. Additional variants, layout scales and timing roles follow the skill templates. Source links give context. The optional fonts use system fallbacks when absent. |

## Verification

- Initial extraction on 2026-12-20. The mock validator passed before and after integration with 13 screens and 61 states.
- The design-system validator passed for 70 HTML pages including 12 foundations, 49 components and eight patterns. The foundation inventory matched all 226 CSS token names once each.
- The contrast validator passed 158 pairs in each theme. A browser check also compared visible text with its nearest opaque background. This check excludes disabled controls and does not simulate compositing or certify WCAG conformance.
- Reviewed Edge screenshot sheets at 360 and 1280px in both themes for the index, Button, Text field, Composer, Color and all 61 mock states. Checked documentation overflow at 320 and 1280px. Tested modal dismissal, tab selection and theme switching. Screenshots and the harvest stay in the ignored .cache folder.
- The specimens demonstrate appearance and selected local interactions. No Tutti calls, microphone access or application routing are wired. Assistive technology, zoom and device testing remain manual acceptance checks.

From the repository root, use PowerShell to repeat the checks and JSON export.

```powershell
$tools = '.agents/skills/extracting-design-systems/scripts'
python -B "$tools/tokens_to_json.py" docs/design-system/tokens/tokens.css
python -B "$tools/check_design_system.py" docs/design-system
python -B "$tools/check_contrast.py" docs/design-system/tokens/tokens.css
python -B .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks
```


## Angular bindings

Use the [native host directives](../../frontend/projects/components/directives.ts) to apply base classes and semantics without extra wrapper elements. Import only the directives a template uses. Keep labels, state, event handling and child markup in the feature template. The [brand mark](../../frontend/projects/components/brand-mark/brand-mark.ts) and [theme control](../../frontend/projects/components/theme-toggle/theme-toggle.ts) own their markup. Run the deployed theme test from frontend with `npx playwright test e2e/themes.spec.ts`. It reads the same contrast matrix used by the token validator.
