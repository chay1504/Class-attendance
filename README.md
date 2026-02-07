# Attendance Management System

A comprehensive attendance tracking system for educational institutions with local data storage.

## Features

✅ **Teacher Authentication** - Secure login/signup system
✅ **Multiple Workspaces** - Create separate classrooms with different roll number ranges
✅ **Daily Attendance Entry** - Mark morning and evening sessions separately
✅ **Holiday Management** - Mark holidays and Sundays automatically
✅ **Smart Calculations** - Automatic calculation of 1st half, 2nd half, and overall attendance
✅ **Multiple Export Formats** - Download reports in CSV, Excel (.xls), and Word (.doc) formats
✅ **Local Storage** - All data stored locally in your browser (no cloud required)

## Prerequisites

Before starting, please ensure you have the necessary software installed. See [PREREQUISITES.md](./PREREQUISITES.md) for details.

## How to Use

### 1. Starting the Application

**Option A: Using the Batch File (Easiest)**
- Double-click `start.bat` in the project folder
- The app will automatically open in your browser

**Option B: Manual Start**
- Open terminal in the project folder
- Run: `npm run dev`
- Open browser and go to: http://localhost:5173

### 2. First Time Setup

1. **Sign Up**
   - Enter your name
   - Enter your phone number (10 digits)
   - Create a password
   - Click "Create Account"

2. **Create a Workspace**
   - Click "Create Workspace"
   - Enter class name (e.g., "November Batch A")
   - Enter start roll number (e.g., 67)
   - Enter end roll number (e.g., 132)
   - Click "Save"

### 3. Daily Attendance Entry

1. Click on a workspace to open it
2. Select the date
3. If it's a holiday, toggle the "Holiday" switch
4. For regular days:
   - Click on roll numbers to mark them as **ABSENT** in Morning session
   - Click on roll numbers to mark them as **ABSENT** in Evening session
   - Students NOT clicked are marked as PRESENT
5. Click "Save Attendance"

### 4. Viewing Reports

1. Click on "Reports" tab
2. Select date range (From month/year to To month/year)
3. View the detailed report showing:
   - 1st Half (Days 1-15): Working days, Present, Absent, Percentage
   - 2nd Half (Days 16-End): Working days, Present, Absent, Percentage
   - Overall Total: Combined statistics
4. Download reports in your preferred format:
   - **CSV** - For data analysis
   - **Excel** - For spreadsheet editing
   - **Word** - For documentation

## Attendance Calculation Logic

- **Full Present (1.0)**: Student present in both morning AND evening
- **Half Present (0.5)**: Student present in only morning OR evening
- **Absent (0.0)**: Student absent in both sessions
- **Sundays & Holidays**: Not counted as working days

## Data Storage

All data is stored locally in your browser's localStorage:
- **Users**: Login credentials
- **Classrooms**: Workspace information
- **Attendance Records**: Daily attendance data

### Backing Up Your Data

To backup your data:
1. Open browser console (F12)
2. Go to "Application" tab → "Local Storage"
3. Copy all the data
4. Save it in a text file

To restore:
1. Open browser console
2. Paste the data back into Local Storage

## Export Formats

### CSV Format
- Comma-separated values
- Opens in Excel, Google Sheets, or any text editor
- Best for data analysis and importing into other systems

### Excel Format (.xls)
- Tab-separated values with .xls extension
- Opens directly in Microsoft Excel
- Preserves formatting and can be edited

### Word Format (.doc)
- HTML table format with .doc extension
- Opens in Microsoft Word
- Best for printing and documentation
- Includes classroom name and date range

## File Structure

```
class attendance/
├── src/
│   ├── App.jsx          # Main application component
│   ├── index.css        # Tailwind CSS imports
│   └── main.jsx         # React entry point
├── start.bat            # Windows batch file to start app
├── package.json         # Project dependencies
└── README.md           # This file
```

## Technical Details

- **Framework**: React + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Storage**: Browser localStorage
- **No Backend Required**: Fully client-side application

## Troubleshooting

**App won't start?**
- Make sure Node.js is installed
- Run `npm install` first
- Check if port 5173 is available

**Data disappeared?**
- Check if you're using the same browser
- Check if browser data was cleared
- Restore from backup if available

**Can't download reports?**
- Check browser's download settings
- Allow pop-ups for localhost
- Try a different browser

## Support

For issues or questions, check:
- Browser console for errors (F12)
- Make sure all dependencies are installed
- Try clearing browser cache and reloading

---

**Made with ❤️ for Educational Institutions**
