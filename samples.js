/* Two short sample course documents, so Mekor can be tried in one tap. Each item in pages is one page. */
window.MEKOR_SAMPLES = {
  he: [
    { name: 'מבני נתונים, סיכום.md', pages: [
      'מחסנית\nמחסנית היא מבנה נתונים שפועל לפי עיקרון LIFO: האיבר האחרון שנכנס הוא הראשון שיוצא. הפעולות העיקריות הן push, שמכניסה איבר לראש המחסנית, ו-pop, שמוציאה אותו. שתיהן לוקחות O(1). משתמשים במחסנית במחסנית הקריאות של פונקציות, בבדיקת איזון סוגריים ובביטול פעולות (Undo).',
      'תור\nתור פועל לפי עיקרון FIFO: מכניסים בסוף ומוציאים מההתחלה, כמו שורה בקופה. בתור מעגלי משתמשים במערך ובשני אינדקסים כדי שכל פעולה תיקח O(1) בלי להזיז איברים. סריקת BFS בגרף משתמשת בתור כדי לעבור על הצמתים לפי שכבות.',
      'רשימה מקושרת\nרשימה מקושרת בנויה מצמתים, וכל צומת מחזיק ערך ומצביע לצומת הבא. הכנסה ומחיקה בתחילת הרשימה לוקחות O(1), אבל גישה לאיבר במקום ה-k לוקחת O(k) כי צריך לעבור על הרשימה. ברשימה דו כיוונית לכל צומת יש גם מצביע לצומת הקודם.',
      'עץ חיפוש בינארי\nבעץ חיפוש בינארי, כל הערכים בתת העץ השמאלי קטנים מהשורש וכל הערכים בתת העץ הימני גדולים ממנו. חיפוש, הכנסה ומחיקה לוקחים O(h), כאשר h הוא גובה העץ. בעץ מאוזן כמו AVL הגובה הוא O(log n). סריקה תוכית (In-order) של עץ חיפוש מחזירה את הערכים בסדר עולה.',
      'טבלת גיבוב\nטבלת גיבוב שומרת זוגות של מפתח וערך, ומשתמשת בפונקציית גיבוב כדי לחשב את התא שבו נשמר המפתח. כששני מפתחות מקבלים את אותו תא זו התנגשות. פותרים אותה בשרשור (רשימה בכל תא) או בגישה פתוחה. בממוצע חיפוש לוקח O(1), אבל במקרה הגרוע, כשכל המפתחות מתנגשים, הוא לוקח O(n).',
      'ערימה\nערימת מינימום היא עץ בינארי כמעט שלם שבו כל צומת קטן או שווה לילדים שלו, ולכן המינימום תמיד בשורש. הוצאת המינימום והכנסה לוקחות O(log n). בניית ערימה ממערך לוקחת O(n) בלבד. משתמשים בערימה בתור עדיפויות, באלגוריתם דייקסטרה ובמיון ערימה.'
    ] },
    { name: 'אלגוריתמים, הרצאות 1 עד 5.md', pages: [
      'סיבוכיות\nסיבוכיות זמן מתארת כמה צעדים אלגוריתם עושה ביחס לגודל הקלט n. הסימון O גדול נותן חסם עליון, Ω נותן חסם תחתון ו-Θ נותן חסם הדוק. לדוגמה, חיפוש בינארי במערך ממוין לוקח O(log n) כי בכל צעד חצי מהמערך נפסל.',
      'מיונים\nמיון מיזוג מחלק את המערך לשני חצאים, ממיין כל חצי ברקורסיה וממזג, ולכן הוא לוקח O(n log n) תמיד ודורש זיכרון נוסף של O(n). מיון מהיר בוחר ציר ומחלק סביבו. בממוצע הוא לוקח O(n log n), אבל במקרה הגרוע O(n²). כל מיון שמבוסס על השוואות צריך לפחות Ω(n log n) השוואות.',
      'גרפים\nגרף מיוצג ברשימת שכנויות, שתופסת O(V+E) זיכרון, או במטריצת שכנויות, שתופסת O(V²). סריקת BFS מוצאת מסלולים קצרים ביותר בגרף בלי משקלים. סריקת DFS משמשת למיון טופולוגי ולמציאת רכיבי קשירות. שתי הסריקות לוקחות O(V+E).',
      'דייקסטרה\nאלגוריתם דייקסטרה מוצא את המסלולים הקצרים ביותר ממקור אחד בגרף עם משקלים אי שליליים. הוא משתמש בתור עדיפויות, ובמימוש עם ערימה בינארית הוא לוקח O((V+E) log V). כשיש משקלים שליליים משתמשים באלגוריתם בלמן פורד, שלוקח O(VE) ויודע לזהות מעגל שלילי.',
      'תכנות דינמי\nתכנות דינמי פותר בעיה על ידי פירוק לתתי בעיות חופפות ושמירת התוצאה של כל אחת בטבלה, כדי לא לחשב אותה שוב. שני התנאים הם תת מבנה אופטימלי ותתי בעיות חופפות. דוגמאות מוכרות הן בעיית התרמיל, תת הסדרה המשותפת הארוכה ביותר ומספרי פיבונאצ׳י, שבזכות שמירת תוצאות יורדים מזמן מעריכי ל-O(n).'
    ] }
  ],
  en: [
    { name: 'Data structures, summary.md', pages: [
      'Stack\nA stack is a data structure that works by LIFO: the last item in is the first one out. The main operations are push, which adds an item to the top, and pop, which removes it. Both take O(1). Stacks are used for the function call stack, checking balanced brackets and Undo.',
      'Queue\nA queue works by FIFO: you add at the back and remove from the front, like a line at the checkout. A circular queue uses an array and two indexes so every operation takes O(1) without moving items. BFS on a graph uses a queue to visit the nodes layer by layer.',
      'Linked list\nA linked list is made of nodes, and each node holds a value and a pointer to the next node. Inserting and deleting at the head take O(1), but reaching the item at position k takes O(k) because you have to walk the list. In a doubly linked list every node also points to the previous node.',
      'Binary search tree\nIn a binary search tree, all values in the left subtree are smaller than the root and all values in the right subtree are bigger. Search, insert and delete take O(h), where h is the height of the tree. In a balanced tree like AVL the height is O(log n). An in-order traversal returns the values in ascending order.',
      'Hash table\nA hash table stores key and value pairs and uses a hash function to compute the cell where a key is kept. When two keys get the same cell it is a collision. It is solved with chaining (a list in every cell) or open addressing. On average a lookup takes O(1), but in the worst case, when all keys collide, it takes O(n).',
      'Heap\nA min heap is an almost complete binary tree where every node is smaller than or equal to its children, so the minimum is always at the root. Extracting the minimum and inserting take O(log n). Building a heap from an array takes only O(n). Heaps are used for priority queues, Dijkstra\'s algorithm and heap sort.'
    ] },
    { name: 'Algorithms, lectures 1 to 5.md', pages: [
      'Complexity\nTime complexity describes how many steps an algorithm takes relative to the input size n. Big O gives an upper bound, Omega gives a lower bound and Theta gives a tight bound. For example, binary search on a sorted array takes O(log n) because every step rules out half of the array.',
      'Sorting\nMerge sort splits the array into two halves, sorts each half recursively and merges them, so it always takes O(n log n) and needs O(n) extra memory. Quick sort picks a pivot and partitions around it. On average it takes O(n log n), but in the worst case O(n²). Any comparison based sort needs at least Omega(n log n) comparisons.',
      'Graphs\nA graph is stored as an adjacency list, which takes O(V+E) memory, or an adjacency matrix, which takes O(V²). BFS finds shortest paths in an unweighted graph. DFS is used for topological sort and for finding connected components. Both traversals take O(V+E).',
      'Dijkstra\nDijkstra\'s algorithm finds the shortest paths from one source in a graph with non negative weights. It uses a priority queue, and with a binary heap it takes O((V+E) log V). When there are negative weights you use Bellman Ford, which takes O(VE) and can detect a negative cycle.',
      'Dynamic programming\nDynamic programming solves a problem by splitting it into overlapping subproblems and saving the result of each one in a table, so it is never computed twice. The two conditions are optimal substructure and overlapping subproblems. Well known examples are the knapsack problem, the longest common subsequence and Fibonacci numbers, which drop from exponential time to O(n) thanks to saved results.'
    ] }
  ]
};
