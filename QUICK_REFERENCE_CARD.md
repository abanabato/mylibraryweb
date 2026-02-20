# 🎓 Quick Reference: Class Filtering in All Reports

## 📊 Reports with Class Filtering (4 Total)

---

## 1️⃣ BORROWED BOOKS REPORT

**📍 Location:** Reports → Borrowed Books (1st tab)

**🎯 Purpose:** See who currently has books

### Filters:
- **Period:** Today | This Week | This Month | This Term | This Year | All Time
- **Class:** All | S1 | S2 | S3 | S4 | S5 | S6 ⭐ NEW!

### Quick Uses:
```
Find: Books borrowed by S3 students this week
Set: Period = This Week, Class = S3

Find: All S1 students with books right now
Set: Period = All Time, Class = S1

Find: S5 students who borrowed today
Set: Period = Today, Class = S5
```

### Export: `borrowed_books.csv` (includes Class column)

---

## 2️⃣ OVERDUE BOOKS REPORT

**📍 Location:** Reports → Overdue Books (3rd tab)

**🎯 Purpose:** Follow up on late returns

### Filters:
- **Class:** All | S1 | S2 | S3 | S4 | S5 | S6 ⭐ NEW!

### Quick Uses:
```
Find: S2 students with overdue books
Set: Class = S2

Find: All S4 overdue items for follow-up
Set: Class = S4

Find: S6 students to remind
Set: Class = S6
```

### Export: `overdue_books.csv` (includes Class column + contact info)

**💡 Tip:** Export and use contact column for SMS reminders!

---

## 3️⃣ MEMBERS WHO BORROWED REPORT

**📍 Location:** Reports → Members Who Borrowed (6th tab)

**🎯 Purpose:** Track borrowing patterns and find non-readers

### Filters:
- **Period:** Today | This Week | This Month | This Term | This Year | All Time
- **Status:** All | Currently Borrowing | Returned All | Not Currently Borrowing ⭐
- **Class:** All | S1 | S2 | S3 | S4 | S5 | S6 ⭐

### Quick Uses:
```
Find: S1 students who didn't bring books (YOUR REQUEST!)
Set: Period = All Time, Status = Not Currently Borrowing, Class = S1

Find: S3 active readers this month
Set: Period = This Month, Status = Currently Borrowing, Class = S3

Find: S5 students who returned everything this term
Set: Period = This Term, Status = Returned All, Class = S5

Find: All S2 borrowing history
Set: Period = All Time, Status = All Members, Class = S2
```

### Export: `members_borrowing_history.csv` (includes all stats)

**💡 Tip:** Use "Not Currently Borrowing" to find students who need encouragement!

---

## 4️⃣ ALL TRANSACTIONS REPORT

**📍 Location:** Reports → All Transactions (8th tab)

**🎯 Purpose:** Complete activity log

### Filters:
- **Class:** All | S1 | S2 | S3 | S4 | S5 | S6 ⭐ NEW!

### Quick Uses:
```
Find: All S4 borrowing and return history
Set: Class = S4

Find: Complete S1 transaction log
Set: Class = S1

Find: S6 activity for term report
Set: Class = S6
```

### Export: `all_transactions.csv` (complete history with Class column)

**💡 Tip:** Perfect for term-end reports and audits!

---

## 🚀 Common Workflows

### Workflow 1: Weekly Overdue Follow-Up
```
Monday Morning Routine:
1. Reports → Overdue Books
2. Check each class: S1, S2, S3, S4, S5, S6
3. Export CSV for classes with overdue books
4. Send targeted SMS reminders
Time: 5 minutes for all classes
```

---

### Workflow 2: Find Non-Reading Students
```
Monthly Task:
1. Reports → Members Who Borrowed
2. Period = This Month
3. Status = Not Currently Borrowing
4. For each class: S1 → S2 → S3 → S4 → S5 → S6
5. Export and follow up
Time: 10 minutes for all classes
```

---

### Workflow 3: Class Teacher Request
```
Teacher: "Can you give me S3 borrowing data?"
Solution:
1. Reports → All Transactions
2. Class = S3
3. Export CSV
4. Email to teacher
Time: 30 seconds!
```

---

### Workflow 4: Term-End Statistics
```
End of Term:
1. Reports → Borrowed Books
2. Period = This Term
3. For each class, note totals
4. Create comparison chart
5. Reports → Members Who Borrowed
6. Export each class for records
Time: 15 minutes for complete report
```

---

## 📋 Quick Filter Combinations

| What You Want | Report | Filters to Set |
|---------------|--------|----------------|
| S1 non-readers | Members Who Borrowed | Status: Not Currently Borrowing, Class: S1 |
| S3 overdue books | Overdue Books | Class: S3 |
| S5 active readers | Borrowed Books | Period: This Week, Class: S5 |
| S2 complete history | All Transactions | Class: S2 |
| S4 this term | Members Who Borrowed | Period: This Term, Class: S4 |
| S6 who returned all | Members Who Borrowed | Status: Returned All, Class: S6 |

---

## 💡 Pro Tips

### Tip 1: Start Broad, Then Narrow
1. First view: All Classes
2. Identify problem areas
3. Then filter by specific class

### Tip 2: Export for Records
- Always export class-specific data
- Keep monthly archives
- Compare term-to-term

### Tip 3: Use Contact Column
- Overdue Reports include phone numbers
- Perfect for targeted SMS campaigns
- Class-specific reminders work better

### Tip 4: Combine Filters
- Period + Class = specific timeframe for class
- Status + Class = specific behavior for class
- All three = super precise targeting

---

## 🎯 Answer These Questions in Seconds:

✅ "Which S1 students haven't borrowed this term?"
→ Members Who Borrowed: Period=This Term, Status=Not Currently Borrowing, Class=S1

✅ "Does S3 have any overdue books?"
→ Overdue Books: Class=S3

✅ "What did S5 students borrow this week?"
→ Borrowed Books: Period=This Week, Class=S5

✅ "Show me all S2 activity"
→ All Transactions: Class=S2

✅ "Which class reads the most?"
→ Members Who Borrowed: Check each class, compare Total Borrowed

✅ "S4 students currently reading?"
→ Borrowed Books: Class=S4

---

## 📊 Data Columns by Report

### Borrowed Books:
Member ID | Member Name | **Class** ⭐ | Book Title | ISBN | Borrow Date | Due Date | Days Left

### Overdue Books:
Member ID | Member Name | **Class** ⭐ | Book Title | ISBN | Due Date | Days Overdue | Contact

### Members Who Borrowed:
Member ID | Member Name | Class | Total Borrowed | Currently Borrowed | Returned | Overdue | Contact

### All Transactions:
Date | Member | **Class** ⭐ | Book Title | ISBN | Type | Status

---

## 🎨 Color Coding

All reports use consistent colors:
- 🟢 **Green:** Good/Available/Completed
- 🟡 **Yellow:** Warning/Soon Due/Active
- 🔴 **Red:** Danger/Overdue/Problem
- ⚪ **Gray:** Neutral/Zero

---

## 📥 Export Tips

1. **Click Export CSV** after setting filters
2. File automatically downloads with filtered data
3. Filename indicates report type
4. All exports include Class column
5. Open in Excel/Sheets for further analysis

---

## ⚡ Speed Tips

### Fastest Ways to Common Tasks:

**Find overdue for S2:** (3 clicks)
Reports → Overdue Books → Class: S2

**Export S3 activity:** (4 clicks)
Reports → All Transactions → Class: S3 → Export CSV

**Check S1 non-readers:** (5 clicks)
Reports → Members Who Borrowed → Status: Not Currently Borrowing → Class: S1

**View S5 current borrowing:** (4 clicks)
Reports → Borrowed Books → Class: S5

---

## 🆘 Troubleshooting

**No data showing?**
- Check if the class has any activity
- Try changing Period to "All Time"
- Verify you selected the right class

**Export empty?**
- Make sure data appears in table first
- Filters are applied to export
- Check if filters are too restrictive

**Wrong class data?**
- Double-check class filter dropdown
- "All Classes" shows everyone
- Specific class shows only that class

---

## ✅ Remember:

✓ All 4 reports now have class filtering
✓ Filters work instantly
✓ Exports respect your filters
✓ Combine filters for precision
✓ Class column appears in all exports
✓ Works on desktop and mobile

---

**Print this page and keep it near your computer for quick reference!** 📄

**Version:** 2.2 - Complete Class Filtering
**Last Updated:** February 2026
