# Personal Finance Dashboard

A modern, interactive web app for tracking your expenses, income, and savings goals. Visualize your finances with animated charts, manage multiple plans, and export your dashboard as a PDF—all in your browser, with no server required.

## Features

- **Dashboard Visualization:** Animated bar charts for expenses, income, and savings goals using D3.js.
- **Real Data Input:** Add your own expenses, income sources, and savings goals.
- **Local Storage:** All your data is saved in your browser and restored automatically.
- **Undo/Redo:** Easily revert or reapply changes to your financial data.
- **Clear All:** Reset your dashboard with a single click.
- **Plan Management:** Save multiple financial plans and reload them anytime.
- **Export to PDF:** Print or save your dashboard as a PDF for sharing or record-keeping.
- **Responsive Design:** Clean, modern UI that works on desktop and tablets.

## Usage

1. **Open `index.html` in your browser.**
2. Add expenses, income, and savings goals using the forms.
3. Use the dashboard controls to undo, redo, clear, save/load plans, or export as PDF.
4. All data is stored locally—no sign-up or server needed.

## Project Structure

```
index.html         # Main HTML file
style.css          # Dashboard and chart styling
script.js          # All dashboard logic and chart rendering
README.md          # Project documentation
```

## Dependencies
- [D3.js](https://d3js.org/) (loaded via CDN)

## Customization
- You can edit the default categories and goals in `script.js`.
- To add more chart types or features, extend the JavaScript and HTML as needed.

## License
MIT License. Free for personal and educational use.

---

