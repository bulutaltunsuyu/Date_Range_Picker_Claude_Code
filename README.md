# DateRangePicker - Airbnb Style

A modern, responsive date range picker component inspired by Airbnb's design, built with pure Vanilla JavaScript and SCSS. No external dependencies except for Bootstrap's grid system.

## 🌟 Features

- **Airbnb-inspired Design**: Clean, modern interface similar to Airbnb's date picker
- **Pure Vanilla JavaScript**: No framework dependencies, lightweight and fast
- **SCSS Styling**: Modular and maintainable styles with variables and mixins
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Turkish & English Support**: Built-in language support with easy extensibility
- **Date Range Selection**: Visual feedback for date ranges with hover effects
- **Preset Options**: Quick selection for common date ranges (This Week, This Month, etc.)
- **Keyboard Support**: ESC key to close, Tab navigation
- **ASP.NET Ready**: Hidden inputs for easy integration with ASP.NET Web 9.0

## 🚀 Demo

Open `index.html` in your browser to see the DateRangePicker in action.

## 📦 Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/Date_Range_Picker_Claude_Code.git
cd Date_Range_Picker_Claude_Code
```

2. Include the necessary files in your HTML:
```html
<!-- CSS -->
<link rel="stylesheet" href="assets/bootstrap-grid.css">
<link rel="stylesheet" href="styles/main.css">

<!-- JavaScript -->
<script src="daterangepicker.js"></script>
```

## 💻 Usage

### Basic Usage

```html
<input type="text" id="dateRange" placeholder="Select dates" readonly>

<script>
const dateRangePicker = new DateRangePicker('#dateRange', {
    language: 'tr',
    minDate: new Date(),
    maxDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
    onSelect: function(startDate, endDate) {
        console.log('Selected:', startDate, endDate);
    }
});
</script>
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `language` | string | 'tr' | Language for month and day names ('tr' or 'en') |
| `minDate` | Date | null | Minimum selectable date |
| `maxDate` | Date | null | Maximum selectable date |
| `startDate` | Date | null | Pre-selected start date |
| `endDate` | Date | null | Pre-selected end date |
| `onSelect` | function | null | Callback when dates are selected |
| `onChange` | function | null | Callback when selection changes |
| `showPresets` | boolean | true | Show preset date range buttons |
| `autoApply` | boolean | false | Auto-apply selection without clicking Apply |

### Methods

```javascript
// Show the picker
dateRangePicker.show();

// Hide the picker
dateRangePicker.hide();

// Set dates programmatically
dateRangePicker.setDates(startDate, endDate);

// Get selected dates
const dates = dateRangePicker.getDates();
// Returns: { startDate: Date, endDate: Date }

// Clear selection
dateRangePicker.clear();

// Destroy the picker
dateRangePicker.destroy();
```

## 🎨 Customization

### SCSS Variables

The component uses SCSS variables for easy theming. Edit `styles/_variables.scss`:

```scss
$primary-color: #FF385C;        // Main accent color
$secondary-color: #222222;      // Text color
$selection-range: #F0F0F0;      // Range background
$selection-hover: #E6E6E6;      // Hover background
```

### Compiling SCSS

To compile SCSS to CSS:

```bash
npx sass styles/main.scss styles/main.css
```

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 ASP.NET Integration

The component automatically populates hidden inputs for server-side processing:

```html
<input type="hidden" id="startDate" name="startDate">
<input type="hidden" id="endDate" name="endDate">
```

In your ASP.NET controller:

```csharp
[HttpPost]
public IActionResult BookingForm(DateTime? startDate, DateTime? endDate)
{
    // Process the dates
}
```

## 📁 Project Structure

```
Date_Range_Picker_Claude_Code/
├── index.html              # Demo page
├── daterangepicker.js      # Main JavaScript component
├── assets/
│   └── bootstrap-grid.css # Bootstrap grid system only
└── styles/
    ├── main.scss          # Main stylesheet
    ├── main.css           # Compiled CSS
    ├── _variables.scss    # SCSS variables
    ├── _mixins.scss       # SCSS mixins
    ├── _calendar.scss     # Calendar specific styles
    └── _responsive.scss   # Responsive design styles
```

## 🛠️ Development

### Prerequisites

- Node.js (for SCSS compilation)
- Any modern web browser
- Text editor or IDE

### Development Server

Run a simple HTTP server for development:

```bash
# Using Python
python3 -m http.server 8000

# Using Node.js
npx http-server
```

## 📄 License

MIT License - feel free to use this component in your projects.

## 🙏 Credits

- Inspired by [Airbnb](https://www.airbnb.com) date picker design
- Built with Vanilla JavaScript
- Styled with SCSS
- Grid system from Bootstrap

## 🐛 Bug Reports

If you find any bugs, please report them at the [Issues](https://github.com/yourusername/Date_Range_Picker_Claude_Code/issues) page.

## ✨ Contributing

Contributions are welcome! Please feel free to submit a Pull Request.