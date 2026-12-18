# Admin forms

How fields and groups are laid out in the admin forms, and the order of each form. A new form or field is checked against these rules. When a rule gets in the way, it is changed here, not broken silently.

The rules follow the accepted guidance on form design:
- Luke Wroblewski, «Web Form Design: Filling in the Blanks» (2008);
- Nielsen Norman Group, [Website Forms Usability: Top 10 Recommendations](https://www.nngroup.com/articles/web-form-design/);
- Baymard Institute, [Avoid Multi-Column Forms](https://baymard.com/blog/avoid-multi-column-forms);
- GOV.UK Design System, [Question pages](https://design-system.service.gov.uk/patterns/question-pages/).

## Rules

### Order

1. **Fields follow the order in which a person thinks of the thing: from what it is to its details.** First what it is (photo, title, description), then what it is like (date, materials, size), then how it is sold, then where it is shown, and the extras last.
2. **Required above optional.** A form can be filled from the top and left once the required fields end. Optional fields and groups (search, process) come last.
3. **Inside a group, the order in which the value reads on the site or in life:** width × height, month and year, country and city, price and discount. The group «О работе» reads as the caption of a work on the site and as a museum label: date, medium (materials), dimensions, then place.
4. **The order of a form is not bent to how often a field changes.** What changes most often moves to the fixed places (rule 9); the order by meaning stays.
5. **A single photo that stands for the item comes first, its description beside it.** A list of photos comes after the texts, or it pushes the title several screens down.
6. **Lists of like items (page heroes, links) follow the order in which the site shows them.** Heroes follow the menu of the site; links go from the main one to the minor ones.

### Groups

7. **A group holds the fields one thinks of together.** Its heading names everything in it and does not repeat the name of the form: not «Работа» in the form of a work, but «Основное».
8. **Groups are needed past seven fields.** A short form (section, collection, contacts) has no group headings.

### Fixed places

9. **The status «Показывать на сайте» sits in the bar over the form, not in a group.** It is the main switch of the item and must be seen at once. The same bar holds the language of the form and the link «Открыть на сайте».
10. **«Сохранить» and «Отменить изменения» sit in a bar that stays in view while the form does.** The main action looks the same across the admin: a filled button by the column of fields.
11. **A dangerous action (deletion) sits apart from «Сохранить», at the very bottom of the form, and asks to confirm.**

### Columns and fields

12. **One column.** Side by side go only the parts of one value (width and height, month and year, country and city, price and discount) and like short fields of one group (currency rates). Fields of different meaning are never put in two columns: the reading order zigzags.
13. **The width of a field matches the length of the expected answer:** a year is short, a title long.
14. **Optional fields are marked («Необязательно»), required ones are not.**
15. **Examples do not look like values.** A number in an empty field (50, 2026, 1 500) looks typed in. An example number goes in the hint under the field; inside the field only an example phrase may stay («Например: Слон на закате»).
16. **A hint of a whole group sits under its heading**, not under its last field.

## The order of each form

### Work

| | Where | Fields |
|---|---|---|
| — | bar over the form | Language · Показывать на сайте · Открыть на сайте |
| 1 | Основное | Photo and its description · Title · Description |
| 2 | О работе | Month and year · Materials · Format · Width and height · Country and city |
| 3 | Продажа | What is sold · Original (status) or edition · Price and discount · Total and prices in currencies |
| 4 | Разделы и коллекция | Sections · Collection |
| 5 | Для поиска на сайте | Colors · Palettes |
| 6 | Процесс | Process photos · About the process |

### Print

| | Where | Fields |
|---|---|---|
| — | bar over the form | Показывать на сайте |
| 1 | Работа | The work (a choice for a new print, a link for a saved one) |
| 2 | Бумага и размеры | Table of sizes · Prices in currencies (folded) |

### Collection

Cover and its description · Title · Description · Start and end year · Works. No groups.

### Section

Title · Subsections. No groups.

### Project

Title · Description · Link · Project photos. No groups.

### Intros of the gallery and the projects

Main text.

### «О сайте»

Tabs by the parts of the page: Texts · My photo · Process.

### Contacts

Tabs: Links · Photos.
- Links, in one column: Email · Instagram · LinkedIn · YouTube.
- Photos: Show photos from the gallery · Photos.

### Currencies

The group «Сколько стоит 1 $» with its hint under the heading; the rates in two columns (rule 12).

### Page heroes

In the order of the menu of the site: Home · Gallery · Exhibitions · Projects · About · Contacts.

### Reference lists (materials, papers, colors, palettes)

The new item on top, the list below.
