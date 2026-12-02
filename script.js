/* ==========================================
   CAMPUS LEARN - COMPLETE SCRIPT
   Notes + Quiz + Code Detection
========================================== */

const API_BASE = "https://campus-learn.onrender.com";

const subjects = {
    "Computers": [
        "Computer Fundamentals", "Operating Systems",
        "Computer Networks", "DBMS", "Data Structures",
        "Computer Architecture", "Internet", "Cyber Security"
    ],
    "C Programming": [
        "Introduction to C", "Variables and Data Types",
        "Operators", "Conditional Statements", "Loops",
        "Functions", "Arrays", "Pointers", "Structures",
        "Strings", "Recursion", "File Handling"
    ],
    "Python": [
        "Introduction to Python", "Variables", "Data Types",
        "Operators", "Conditional Statements", "Loops",
        "Functions", "Lists", "Tuples", "Dictionaries",
        "OOP", "File Handling", "Modules", "Exception Handling"
    ],
    "Java": [
        "Introduction to Java", "Classes and Objects",
        "Variables", "Constructors", "Inheritance",
        "Polymorphism", "Encapsulation", "Abstraction",
        "Exception Handling", "Interfaces", "Collections"
    ],
    "Artificial Intelligence": [
        "Introduction to AI", "Machine Learning",
        "Deep Learning", "Neural Networks",
        "Natural Language Processing", "Computer Vision",
        "Generative AI", "Robotics", "Expert Systems"
    ]
};

let selectedSubject = "Python";
let selectedTopic = "";
let selectedYear = localStorage.getItem("campus_year") || "First Year";
let selectedLanguage = localStorage.getItem("campus_language") || "English";

let savedNotes = JSON.parse(localStorage.getItem("campus_notes") || "[]");
let studiedTopics = JSON.parse(localStorage.getItem("campus_topics") || "[]");

let currentQuiz = [];
let quizSubmitted = false;
let quizAnswers = {};

let usedQuizQuestions = JSON.parse(
    localStorage.getItem("campus_used_quiz_questions") || "{}"
);

/* ==========================================
   COMMON HELPERS
========================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function saveLocalData() {
    localStorage.setItem("campus_notes", JSON.stringify(savedNotes));
    localStorage.setItem("campus_topics", JSON.stringify(studiedTopics));
    localStorage.setItem("campus_year", selectedYear);
    localStorage.setItem("campus_language", selectedLanguage);
}

async function callAPI(endpoint, data) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Request failed");
    }

    return result;
}

function showMessage(element, message, type = "info") {
    if (!element) return;

    const colors = {
        info: "#e0e7ff",
        success: "#dcfce7",
        error: "#fee2e2"
    };

    element.innerHTML = `
        <div class="card" style="
            background:${colors[type]};
            padding:15px;
            border-radius:12px;
        ">
            ${escapeHTML(message)}
        </div>
    `;
}

function getLanguageInstruction() {
    if (selectedLanguage === "Telugu") {
        return "Explain in simple Telugu.";
    }

    if (selectedLanguage === "English + Telugu") {
        return "Explain in English and simple Telugu written using English letters.";
    }

    return "Explain in simple English.";
}

/* ==========================================
   LANGUAGE
========================================== */

function applyLanguage() {
    const language = document.getElementById("language");

    if (language) {
        language.value = selectedLanguage;
    }

    const year = document.getElementById("academic-year");

    if (year) {
        year.value = selectedYear;
    }

    document.documentElement.lang =
        selectedLanguage === "Telugu" ? "te" : "en";
}

function changeLanguage(value) {
    selectedLanguage = value;
    localStorage.setItem("campus_language", value);
    applyLanguage();
}

/* ==========================================
   PAGE NAVIGATION
========================================== */

function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const page = document.getElementById(pageName);

    if (page) {
        page.classList.add("active");
    }

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    if (pageName === "subjects") renderSubjects();
    if (pageName === "notes") renderNotes();
    if (pageName === "assistant") renderAssistant();
    if (pageName === "quiz") renderQuiz();
    if (pageName === "codelab") renderCodeLab();
    if (pageName === "dashboard") renderDashboard();
    if (pageName === "settings") renderSettings();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ==========================================
   SUBJECTS
========================================== */

function renderSubjects() {
    const result = document.getElementById("topic-results");
    if (!result) return;

    const topics = subjects[selectedSubject] || [];

    result.innerHTML = `
        <h3>${escapeHTML(selectedSubject)} Topics</h3>
        <div class="subject-grid">
            ${topics.map(topic => `
                <div class="subject-card topic-card">
                    <h3>${escapeHTML(topic)}</h3>
                    <button class="primary-btn"
                        onclick="openTopic('${escapeHTML(topic)}')">
                        Study Topic
                    </button>
                </div>
            `).join("")}
        </div>
    `;
}

function openTopic(topic) {
    selectedTopic = topic;

    const noteSubject = document.getElementById("note-subject");
    const noteTopic = document.getElementById("note-topic");

    if (noteSubject) noteSubject.value = selectedSubject;
    if (noteTopic) noteTopic.value = topic;

    if (!studiedTopics.includes(topic)) {
        studiedTopics.push(topic);
        saveLocalData();
    }

    showPage("notes");
}

function searchTopics() {
    const input = document.getElementById("topic-search");
    const result = document.getElementById("topic-results");

    if (!input || !result) return;

    const search = input.value.toLowerCase().trim();

    const matches = Object.entries(subjects).flatMap(([subject, topics]) =>
        topics
            .filter(topic => topic.toLowerCase().includes(search))
            .map(topic => ({ subject, topic }))
    );

    result.innerHTML = matches.length
        ? matches.map(item => `
            <div class="result-item">
                <strong>${escapeHTML(item.subject)}</strong>
                <p>${escapeHTML(item.topic)}</p>
                <button class="primary-btn"
                    onclick="selectedSubject='${escapeHTML(item.subject)}';openTopic('${escapeHTML(item.topic)}')">
                    Open Notes
                </button>
            </div>
        `).join("")
        : "<p>No matching topics found.</p>";
}

function globalSearch() {
    const input = document.getElementById("global-search");
    const result = document.getElementById("search-results");

    if (!input || !result) return;

    const query = input.value.toLowerCase().trim();

    const matches = Object.entries(subjects).flatMap(([subject, topics]) =>
        topics
            .filter(topic =>
                topic.toLowerCase().includes(query) ||
                subject.toLowerCase().includes(query)
            )
            .map(topic => ({ subject, topic }))
    );

    result.innerHTML = matches.length
        ? matches.map(item => `
            <div class="result-item">
                <h3>${escapeHTML(item.subject)}</h3>
                <p>${escapeHTML(item.topic)}</p>
                <button class="primary-btn"
                    onclick="selectedSubject='${escapeHTML(item.subject)}';openTopic('${escapeHTML(item.topic)}')">
                    Open
                </button>
            </div>
        `).join("")
        : "<p>No results found.</p>";
}

/* ==========================================
   NOTES - OFFLINE FALLBACK
========================================== */

function renderNotes() {
    const subject = document.getElementById("note-subject");
    const topic = document.getElementById("note-topic");

    if (subject) {
        subject.value = selectedSubject;
    }

    if (topic && selectedTopic) {
        topic.value = selectedTopic;
    }

    displaySavedNotes();
}
function createOfflineNotes(subject, topic, format) {
    const database = {
        "Computer Fundamentals": {
            definition: "A computer is an electronic device that accepts raw data as input, processes it according to instructions, stores it and produces meaningful information as output.",
            introduction: "Computers are widely used in education, business, banking, healthcare, communication and scientific research.",
            details: [
                "Input: Data and instructions are entered into a computer using devices such as a keyboard, mouse, scanner and microphone.",
                "Processing: The Central Processing Unit (CPU) processes the input data according to program instructions.",
                "Output: The computer presents processed information through devices such as monitors, printers and speakers.",
                "Storage: Data and information can be stored using hard disks, SSDs, pen drives and memory cards.",
                "Hardware refers to the physical components of a computer, while software refers to the programs that instruct the hardware.",
                "The CPU, memory, motherboard and input/output devices work together to perform computer operations."
            ],
            example: "For example, when a student enters marks into a computer, the computer calculates the total and displays the result.",
            applications: "Computers are used for online learning, preparing documents, maintaining records, scientific calculations, communication and financial transactions.",
            conclusion: "A computer is an important electronic device because it performs data processing quickly, accurately and efficiently."
        },

        "Operating Systems": {
            definition: "An Operating System (OS) is system software that manages computer hardware and software resources and provides an interface between the user and the computer.",
            introduction: "An operating system is essential for running application programs and managing the overall activities of a computer.",
            details: [
                "Process Management: It manages running programs and allocates CPU time to processes.",
                "Memory Management: It manages main memory and allocates memory to different programs.",
                "File Management: It organizes files and folders and controls how data is stored and accessed.",
                "Device Management: It controls hardware devices such as printers, keyboards and storage devices.",
                "User Interface: It provides a way for users to interact with the computer through graphical or command-line interfaces.",
                "Security Management: It supports user accounts, permissions and other security features."
            ],
            example: "Windows is an operating system that allows users to open applications, manage files, connect devices and perform daily computer tasks.",
            applications: "Operating systems are used in desktop computers, laptops, smartphones, servers and other digital devices.",
            conclusion: "An operating system makes a computer easier to use by managing its resources and coordinating hardware and software."
        },

        "Variables and Data Types": {
            definition: "A variable is a named storage location used by a program to hold a value. A data type specifies the kind of value that can be stored.",
            introduction: "Variables and data types are fundamental concepts in programming because programs need to store and process different kinds of information.",
            details: [
                "Integer: Stores whole numbers, such as 10, 25 and -5.",
                "Floating-point: Stores numbers containing decimal values, such as 10.5 and 3.14.",
                "Character: Stores a single character, such as 'A' or 'b'.",
                "String: Represents a sequence of characters, such as a person's name. String support differs between programming languages.",
                "Boolean: Represents logical values such as true and false in languages that provide a Boolean type.",
                "Variables make programs flexible because their stored values can be used and updated during execution."
            ],
            example: "In C, the statement int age = 20; declares an integer variable named age and assigns the value 20 to it.",
            applications: "Variables are used to store student marks, names, prices, calculations, user input and other information in programs.",
            conclusion: "Variables and data types help programmers store information correctly and perform suitable operations on it."
        },

        "Loops": {
            definition: "A loop is a programming control structure that repeatedly executes a block of statements while a condition is true or for a specified number of repetitions.",
            introduction: "Loops reduce repeated code and make programs more efficient and easier to maintain.",
            details: [
                "For Loop: Commonly used when the number of repetitions is known or controlled by a counting variable.",
                "While Loop: Repeats a block of statements as long as its condition remains true.",
                "Do-While Loop: Executes the loop body at least once before checking the condition. This loop is available in languages such as C and Java.",
                "Initialization: Establishes the starting value of a loop control variable when one is used.",
                "Condition: Determines whether the loop should continue or stop.",
                "Update: Changes the control variable so that the loop can eventually reach its stopping condition."
            ],
            example: "A for loop can print numbers from 1 to 5 by starting at 1, checking whether the number is at most 5 and increasing it after each repetition.",
            applications: "Loops are used to process arrays, display repeated messages, calculate totals, read records and perform repeated tasks.",
            conclusion: "Loops are important because they allow programmers to execute repeated instructions without writing the same statements many times."
        },

        "Functions": {
            definition: "A function is a named and reusable block of program statements designed to perform a specific task.",
            introduction: "Functions divide large programs into smaller parts, making the code easier to understand, test and maintain.",
            details: [
                "Function Declaration: In languages such as C, a declaration tells the compiler the function name, return type and parameters.",
                "Function Definition: Contains the actual statements that perform the required task.",
                "Function Call: Executes the function from another part of the program.",
                "Parameters: Variables listed in a function definition that receive input values.",
                "Arguments: Actual values supplied when a function is called.",
                "Return Value: A function can send a result back to the calling code when its return type supports it."
            ],
            example: "In C, int add(int a, int b) can return the sum of two integers using return a + b;.",
            applications: "Functions are used in calculations, menu-driven programs, data processing and large software applications.",
            conclusion: "Functions improve code reusability, organization, readability and program maintenance."
        },

        "Inheritance": {
            definition: "Inheritance is an object-oriented programming concept in which a new class can acquire accessible fields and methods from an existing class.",
            introduction: "Inheritance supports code reuse and helps programmers organize related classes into a hierarchy.",
            details: [
                "Parent Class: The existing class whose accessible members may be inherited.",
                "Child Class: The new class that inherits accessible members from the parent class.",
                "Code Reusability: Common functionality can be defined once and reused by related classes.",
                "Method Overriding: A child class may provide its own implementation of an inherited method when the language supports it.",
                "Single Inheritance: A class inherits from one parent class.",
                "Multilevel Inheritance: A class inherits from a class that is itself derived from another class.",
                "Multiple inheritance rules differ between languages. For example, Java classes do not directly extend multiple classes."
            ],
            example: "A Vehicle class may contain common properties such as speed. A Car class can inherit from Vehicle and add car-specific features.",
            applications: "Inheritance is used in software systems where different classes share common properties and behaviours.",
            conclusion: "Inheritance helps organize object-oriented programs and reduces repeated code when classes have related behaviour."
        },

        "Machine Learning": {
            definition: "Machine Learning (ML) is a branch of Artificial Intelligence that enables computer systems to learn patterns from data and use those patterns to make predictions or decisions.",
            introduction: "Machine Learning is useful when writing fixed rules for every possible situation is difficult. It uses data and algorithms to build models.",
            details: [
                "Supervised Learning: The model learns from labelled training data containing inputs and their expected outputs.",
                "Unsupervised Learning: The model finds patterns or groups in data without labelled answers.",
                "Reinforcement Learning: An agent learns by interacting with an environment and receiving rewards or penalties.",
                "Training Data: Data used by an algorithm to learn patterns.",
                "Model: The learned system that makes predictions or decisions.",
                "Testing: Unseen data is used to evaluate how well a trained model performs."
            ],
            example: "An email filtering system can learn from examples of spam and non-spam messages to classify new emails.",
            applications: "Machine Learning is used in recommendation systems, fraud detection, image recognition, forecasting and language processing.",
            conclusion: "Machine Learning helps computers identify patterns in data and solve problems in many real-world fields."
        },

        "Deep Learning": {
            definition: "Deep Learning is a subfield of Machine Learning that uses artificial neural networks with multiple layers to learn complex patterns from data.",
            introduction: "Deep Learning is inspired by the way connected neurons process information in the human brain, although artificial neural networks are mathematical computing models.",
            details: [
                "Input Layer: Receives the data supplied to the neural network.",
                "Hidden Layers: Process information and learn patterns through connected artificial neurons.",
                "Output Layer: Produces the final prediction or result.",
                "Training: The network adjusts its internal parameters using training data and an optimization process.",
                "Large Datasets: Deep Learning often benefits from large amounts of relevant training data.",
                "Computing Power: Training complex deep-learning models can require powerful processors or specialized hardware."
            ],
            example: "An image recognition system can be trained to identify objects such as cars, trees and animals in photographs.",
            applications: "Deep Learning is used in speech recognition, image analysis, language processing, medical image research and autonomous-system research.",
            conclusion: "Deep Learning is an important technology for solving complex problems involving images, sound, language and other large datasets."
        },

        "Pointers": {
            definition: "A pointer is a variable in C that stores the memory address of another variable or a valid memory location.",
            introduction: "Pointers provide a way to work directly with memory addresses and are an important feature of the C programming language.",
            details: [
                "Pointer Declaration: A pointer is declared using the * symbol, such as int *ptr;.",
                "Address-of Operator (&): Obtains the memory address of a variable.",
                "Dereference Operator (*): Accesses the value stored at the memory address held by a valid pointer.",
                "Pointer Initialization: A pointer should be initialized with a valid address or NULL before it is used.",
                "Pointer Arithmetic: Certain arithmetic operations can move a pointer between elements of an array.",
                "Dynamic Memory: Pointers are used with functions such as malloc() and free() to manage dynamically allocated memory."
            ],
            example: "In C, int number = 10; int *ptr = &number; makes ptr store the address of number. The expression *ptr accesses its value.",
            applications: "Pointers are used in arrays, strings, functions, dynamic memory allocation and data structures such as linked lists.",
            conclusion: "Pointers provide powerful memory-handling capabilities in C, but they must be used carefully to avoid invalid memory access."
        },

        "Arrays": {
            definition: "An array is a collection of elements of the same data type stored under one name and accessed using index positions.",
            introduction: "Arrays make it possible to store and process multiple related values without declaring a separate variable for every element.",
            details: [
                "Declaration: In C, an integer array of five elements can be declared as int marks[5];.",
                "Indexing: Array elements are accessed using index values.",
                "Zero-Based Indexing: In C, the first element is at index 0 and the last element of a five-element array is at index 4.",
                "Traversal: A loop can be used to visit each array element.",
                "One-Dimensional Array: Stores elements in a single sequence.",
                "Two-Dimensional Array: Organizes elements in rows and columns and is commonly used to represent tables or matrices.",
                "Bounds: A program should access only valid array positions."
            ],
            example: "In C, int marks[3] = {80, 90, 75}; creates an array containing three integer values. marks[0] gives 80.",
            applications: "Arrays are used to store student marks, lists of numbers, tables, matrix values and collections of similar data.",
            conclusion: "Arrays provide a simple and organized way to store and process multiple values of the same data type."
        },

        "Classes and Objects": {
            definition: "A class is a blueprint that defines the data and behaviour of a group of objects. An object is an instance created from a class.",
            introduction: "Classes and objects are fundamental concepts of object-oriented programming and help represent real-world entities in software.",
            details: [
                "Class: Defines the fields and methods that its objects can have.",
                "Object: An instance of a class that can hold its own state and use the class methods.",
                "Fields: Variables declared in a class to represent data or state.",
                "Methods: Functions associated with a class that define its behaviour.",
                "Constructor: A special mechanism used to initialize a new object in languages such as Java.",
                "Encapsulation: Combines data and related methods and controls access to internal details."
            ],
            example: "A Student class may contain fields such as name and rollNumber and a method such as displayDetails(). Each Student object can hold different values.",
            applications: "Classes and objects are used in student management systems, banking software, games and business applications.",
            conclusion: "Classes and objects help programmers create organized, reusable and maintainable object-oriented programs."
        }
    };

    const data = database[topic];

    if (!data) {
        return `
            <h2>${escapeHTML(topic)}</h2>
            <h3>Offline Notes Not Available</h3>
            <p>Detailed offline notes for this exact topic are not currently available.</p>
            <p>Please check the topic spelling or try one of the available topics.</p>
            <p><strong>Note:</strong> AI-generated notes require a working API connection. This offline version will not invent topic information.</p>
        `;
    }

    const heading = `<h2>${escapeHTML(topic)}</h2>`;
    const intro = `<h3>Introduction</h3><p>${escapeHTML(data.introduction)}</p>`;
    const definition = `<h3>Definition</h3><p>${escapeHTML(data.definition)}</p>`;
    const explanation = `<h3>Detailed Explanation</h3><ul>${data.details.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>`;
    const example = `<h3>Example</h3><p>${escapeHTML(data.example)}</p>`;
    const applications = `<h3>Applications and Importance</h3><p>${escapeHTML(data.applications)}</p>`;
    const conclusion = `<h3>Conclusion</h3><p>${escapeHTML(data.conclusion)}</p>`;

    if (format === "5 Lines") {
        return heading + `<ol>
            <li>${escapeHTML(data.definition)}</li>
            <li>${escapeHTML(data.details[0])}</li>
            <li>${escapeHTML(data.details[1])}</li>
            <li>${escapeHTML(data.example)}</li>
            <li>${escapeHTML(data.applications)}</li>
        </ol>`;
    }

    if (format === "Short Answer") {
        return heading + definition +
            `<p>${escapeHTML(data.details[0])}</p>` +
            `<p>${escapeHTML(data.example)}</p>`;
    }

    if (format === "5-Mark") {
        return heading + definition + intro +
            `<h3>Explanation</h3><ol>${data.details.slice(0, 4).map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ol>` +
            example + conclusion;
    }

    if (format === "10-Mark") {
        return heading + intro + definition + explanation +
            example + applications + conclusion;
    }

    if (format === "One Page") {
        return heading + intro + definition + explanation +
            example + applications + conclusion;
    }

    if (format === "Two Pages" || format === "Detailed Explanation") {
        return heading + intro + definition + explanation +
            `<h3>Practical Example</h3><p>${escapeHTML(data.example)}</p>` +
            `<h3>Uses in Real Life</h3><p>${escapeHTML(data.applications)}</p>` +
            `<h3>Important Points to Remember</h3><ul>${data.details.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>` +
            conclusion;
    }

    return heading + intro + definition + explanation + example + conclusion;
}

async function generateNotes() {
    const subject = document.getElementById("note-subject")?.value || selectedSubject;
    const topic = document.getElementById("note-topic")?.value.trim();
    const format = document.getElementById("note-format")?.value || "Short Answer";
    const result = document.getElementById("notes-result");

    if (!topic) {
        showMessage(result, "Please enter a topic.", "error");
        return;
    }

    selectedSubject = subject;
    selectedTopic = topic;

    result.innerHTML = "<div class='card'>Generating notes...</div>";

    let notes;
    let source = "Offline study notes";

    try {
        const response = await callAPI("/api/notes", {
            subject,
            topic,
            format,
            language: selectedLanguage,
            year: selectedYear
        });

        notes = `<div>${escapeHTML(response.notes).replace(/\n/g, "<br>")}</div>`;
        source = "AI-generated notes";
    } catch (error) {
        notes = createOfflineNotes(subject, topic, format);
    }

    const note = {
        id: Date.now(),
        subject,
        topic,
        format,
        content: notes,
        date: new Date().toLocaleString(),
        source
    };

    result.innerHTML = `
        <div class="card">
            <p><strong>${escapeHTML(source)}</strong></p>
            ${notes}
            <button class="primary-btn" onclick="saveNote(${note.id})">
                Save Notes
            </button>
        </div>
    `;

    window.currentGeneratedNote = note;
}

function saveNote(id) {
    const note = window.currentGeneratedNote;

    if (!note || note.id !== id) return;

    if (!savedNotes.some(item => item.id === id)) {
        savedNotes.unshift(note);
        saveLocalData();
    }

    displaySavedNotes();

    alert("Notes saved successfully!");
}

function displaySavedNotes() {
    const container = document.getElementById("saved-notes");
    if (!container) return;

    container.innerHTML = savedNotes.length
        ? savedNotes.map(note => `
            <div class="card">
                <h3>${escapeHTML(note.topic)}</h3>
                <p>${escapeHTML(note.subject)} | ${escapeHTML(note.format)}</p>
                <small>${escapeHTML(note.date)}</small>
                <div>${note.content}</div>
                <button class="primary-btn"
                    onclick="deleteNote(${note.id})">
                    Delete
                </button>
            </div>
        `).join("")
        : "<p>No saved notes yet.</p>";
}

function deleteNote(id) {
    savedNotes = savedNotes.filter(note => note.id !== id);
    saveLocalData();
    displaySavedNotes();
}

/* ==========================================
   AI ASSISTANT
========================================== */

function renderAssistant() {
    const subject = document.getElementById("assistant-subject");
    if (subject) subject.value = selectedSubject;
}

async function askAssistant() {
    const subject = document.getElementById("assistant-subject")?.value || selectedSubject;
    const question = document.getElementById("assistant-question")?.value.trim();
    const result = document.getElementById("assistant-result");

    if (!question) {
        showMessage(result, "Please enter your question.", "error");
        return;
    }

    result.innerHTML = "<div class='card'>Please wait...</div>";

    try {
        const response = await callAPI("/api/assistant", {
            subject,
            question,
            language: selectedLanguage
        });

        result.innerHTML = `
            <div class="card">
                <h3>Campus Learn Answer</h3>
                <p>${escapeHTML(response.answer).replace(/\n/g, "<br>")}</p>
            </div>
        `;
    } catch (error) {
        showMessage(
            result,
            "AI Assistant is currently unavailable. OpenAI API credits may be required.",
            "error"
        );
    }
}

/* ==========================================
   QUIZ QUESTION BANK
========================================== */

const quizBank = {
    "Computers": [
        ["What does CPU stand for?", ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Control Processing User"], 0, "CPU means Central Processing Unit."],
        ["Which device is used to input text?", ["Monitor", "Keyboard", "Speaker", "Printer"], 1, "A keyboard is an input device."],
        ["Which is an operating system?", ["Windows", "HTML", "CPU", "RAM"], 0, "Windows is an operating system."],
        ["Which memory is volatile?", ["ROM", "Hard Disk", "RAM", "DVD"], 2, "RAM is volatile memory."],
        ["Which is an output device?", ["Mouse", "Keyboard", "Scanner", "Monitor"], 3, "A monitor displays output."],
        ["What does URL stand for?", ["Uniform Resource Locator", "Universal Record Link", "User Reference Location", "Uniform Read Language"], 0, "URL means Uniform Resource Locator."],
        ["Which one is a database system?", ["MySQL", "Windows", "Python", "HTML"], 0, "MySQL is a database management system."],
        ["What does RAM stand for?", ["Read Access Memory", "Random Access Memory", "Run Access Module", "Rapid Action Memory"], 1, "RAM means Random Access Memory."]
    ],

    "C Programming": [
        ["Which symbol ends a C statement?", [";", ":", ".", ","], 0, "A semicolon ends most C statements."],
        ["Which function is the usual starting point of a C program?", ["start()", "main()", "run()", "begin()"], 1, "Execution normally begins at main()."],
        ["Which format specifier is used for an int in printf?", ["%c", "%f", "%d", "%s"], 2, "%d is used for an int."],
        ["Which header is needed for printf()?", ["stdio.h", "math.h", "string.h", "stdlib.h"], 0, "stdio.h declares printf()."],
        ["Which operator gives the address of a variable?", ["*", "&", "%", "#"], 1, "The & operator obtains an address."],
        ["Array indexing in C normally starts at?", ["1", "-1", "0", "2"], 2, "The first array element has index zero."],
        ["Which loop checks its condition before each iteration?", ["while", "do-while only", "switch", "goto"], 0, "A while loop checks its condition before the body."],
        ["Which keyword returns a value from a function?", ["send", "return", "break", "print"], 1, "return sends a value back to the caller."]
    ],

    "Python": [
        ["Which symbol is used for a comment in Python?", ["//", "#", "/*", "<!--"], 1, "Python comments begin with #."],
        ["Which function displays output?", ["input()", "show()", "print()", "write()"], 2, "print() displays output."],
        ["Which data type stores True or False?", ["int", "str", "bool", "list"], 2, "bool stores Boolean values."],
        ["Which brackets create a list?", ["()", "{}", "[]", "<>"], 2, "Square brackets create a list."],
        ["Which keyword defines a function?", ["function", "def", "fun", "define"], 1, "Python uses def to define functions."],
        ["Which keyword is used for a loop over items?", ["for", "repeat", "loop", "each"], 0, "for iterates over an iterable."],
        ["Which method adds an item to a list?", ["push()", "append()", "addLast()", "insertEnd()"], 1, "append() adds an item at the end."],
        ["Which keyword handles an exception?", ["catch", "error", "except", "final"], 2, "except handles matching exceptions."]
    ],

    "Java": [
        ["Which keyword is used to create a class?", ["object", "class", "define", "newclass"], 1, "Java uses the class keyword."],
        ["Which method is the common entry point?", ["start()", "main()", "run()", "execute()"], 1, "The main method is the common entry point."],
        ["Which keyword creates an object?", ["class", "this", "new", "make"], 2, "The new keyword creates objects."],
        ["Java is primarily which type of language?", ["Object-oriented", "Markup", "Query only", "Assembly"], 0, "Java is an object-oriented programming language."],
        ["Which keyword inherits a class?", ["implements", "extends", "inherits", "superclass"], 1, "extends is used for class inheritance."],
        ["Which type stores true or false?", ["int", "char", "boolean", "double"], 2, "boolean stores true or false."],
        ["Which block handles exceptions?", ["try-catch", "if-else", "for-next", "switch-case"], 0, "try-catch is used for exception handling."],
        ["Which keyword prevents method overriding?", ["static", "final", "void", "private"], 1, "A final method cannot be overridden."]
    ],

    "Artificial Intelligence": [
        ["What does AI stand for?", ["Automated Internet", "Artificial Intelligence", "Advanced Interface", "Applied Information"], 1, "AI means Artificial Intelligence."],
        ["Machine Learning is a part of?", ["Artificial Intelligence", "Networking", "Operating Systems", "DBMS"], 0, "Machine Learning is a subfield of AI."],
        ["Which model is inspired by the human brain?", ["Neural Network", "File System", "Compiler", "Database"], 0, "Neural networks are inspired by brain structures."],
        ["Which is an example of NLP?", ["Language translation", "Disk formatting", "Screen brightness", "File compression"], 0, "NLP works with human language."],
        ["Which field helps computers interpret images?", ["Computer Vision", "Accounting", "Networking", "Typing"], 0, "Computer Vision analyses visual information."],
        ["Which learning uses labelled examples?", ["Supervised Learning", "Unsupervised Learning", "Random Search", "Manual Sorting"], 0, "Supervised learning uses labelled data."],
        ["What is a chatbot commonly designed to do?", ["Interact using conversation", "Repair hardware", "Increase RAM", "Print documents"], 0, "Chatbots interact with users through conversation."],
        ["Which is a generative AI task?", ["Creating text", "Changing a keyboard", "Formatting a disk", "Connecting a cable"], 0, "Generative AI can create new content."]
    ]
};

/* ==========================================
   QUIZ
========================================== */

function renderQuiz() {
    const subject = document.getElementById("quiz-subject");
    if (subject) subject.value = selectedSubject;
}

function createQuiz() {
    const subject = document.getElementById("quiz-subject")?.value || selectedSubject;
    const topic = document.getElementById("quiz-topic")?.value.trim() || "General";
    const difficulty = document.getElementById("quiz-difficulty")?.value || "Medium";
    const result = document.getElementById("quiz-result");

    selectedSubject = subject;

    const bank = quizBank[subject] || quizBank["Computers"];

    if (!usedQuizQuestions[subject]) {
        usedQuizQuestions[subject] = [];
    }

    let available = bank
        .map((question, index) => ({ question, index }))
        .filter(item => !usedQuizQuestions[subject].includes(item.index));

    if (available.length < 5) {
        usedQuizQuestions[subject] = [];
        available = bank.map((question, index) => ({ question, index }));
    }

    available.sort(() => Math.random() - 0.5);

    const selected = available.slice(0, 5);

    selected.forEach(item => {
        usedQuizQuestions[subject].push(item.index);
    });

    localStorage.setItem(
        "campus_used_quiz_questions",
        JSON.stringify(usedQuizQuestions)
    );

    currentQuiz = selected.map(item => ({
        question: item.question[0],
        options: item.question[1],
        correctIndex: item.question[2],
        explanation: item.question[3],
        topic,
        difficulty
    }));

    quizAnswers = {};
    quizSubmitted = false;

    displayQuiz();
}

function displayQuiz() {
    const result = document.getElementById("quiz-result");
    if (!result) return;

    result.innerHTML = `
        <div class="card">
            <h2>${escapeHTML(selectedSubject)} Quiz</h2>
            <p>Exactly 5 questions</p>

            ${currentQuiz.map((question, index) => `
                <div class="card quiz-question" id="question-${index}">
                    <h3>${index + 1}. ${escapeHTML(question.question)}</h3>

                    ${question.options.map((option, optionIndex) => `
                        <label style="display:block;padding:8px;">
                            <input type="radio"
                                name="quiz-${index}"
                                value="${optionIndex}"
                                onchange="selectQuizAnswer(${index},${optionIndex})"
                                style="width:auto;">
                            ${escapeHTML(option)}
                        </label>
                    `).join("")}

                    <div id="feedback-${index}"></div>
                </div>
            `).join("")}

            <button class="primary-btn" id="submit-quiz"
                onclick="submitQuiz()">
                Submit Quiz
            </button>

            <div id="quiz-score"></div>
        </div>
    `;
}

function selectQuizAnswer(questionIndex, optionIndex) {
    if (quizSubmitted) return;
    quizAnswers[questionIndex] = optionIndex;
}

function submitQuiz() {
    if (quizSubmitted) return;

    if (Object.keys(quizAnswers).length !== 5) {
        alert("Please answer all 5 questions.");
        return;
    }

    quizSubmitted = true;

    let score = 0;

    currentQuiz.forEach((question, index) => {
        const selected = quizAnswers[index];
        const correct = selected === question.correctIndex;

        if (correct) score++;

        const card = document.getElementById(`question-${index}`);
        const feedback = document.getElementById(`feedback-${index}`);

        if (card) {
            card.style.borderLeft = correct
                ? "6px solid #16a34a"
                : "6px solid #dc2626";
        }

        if (feedback) {
            feedback.innerHTML = `
                <div style="
                    margin-top:12px;
                    padding:12px;
                    border-radius:10px;
                    background:${correct ? "#dcfce7" : "#fee2e2"};
                    color:${correct ? "#166534" : "#991b1b"};
                ">
                    <strong>${correct ? "Correct!" : "Incorrect!"}</strong>
                    <p>Correct Answer: ${escapeHTML(question.options[question.correctIndex])}</p>
                    <p>${escapeHTML(question.explanation)}</p>
                </div>
            `;
        }

        card.querySelectorAll("input").forEach(input => {
            input.disabled = true;
        });
    });

    const scoreElement = document.getElementById("quiz-score");

    if (scoreElement) {
        scoreElement.innerHTML = `
            <div class="card">
                <h2>Quiz Completed!</h2>
                <h3>Score: ${score}/5</h3>
                <p>Correct Answers: ${score}</p>
                <p>Wrong Answers: ${5 - score}</p>
                <button class="primary-btn" onclick="createQuiz()">
                    Try New Quiz
                </button>
            </div>
        `;
    }

    const submitButton = document.getElementById("submit-quiz");
    if (submitButton) submitButton.disabled = true;
}

/* ==========================================
   CODE DETECTION - BASIC OFFLINE CHECKS
========================================== */

function renderCodeLab() {
    const editor = document.getElementById("code-editor");
    if (editor && !editor.value) {
        editor.placeholder = "Paste your C, Python or Java code here...";
    }
}

function offlineCodeCheck(language, code) {
    const errors = [];
    const lines = code.split("\n");
    const lang = language.toLowerCase();

    if (!code.trim()) {
        return {
            errors: [{
                line: 1,
                message: "Code is empty.",
                reason: "You have not entered any program.",
                fix: "Type or paste your code into the editor."
            }],
            correctedCode: code
        };
    }

    function addError(line, message, reason, fix) {
        errors.push({ line, message, reason, fix });
    }

    function checkBrackets() {
        const stack = [];
        const pairs = { ")": "(", "]": "[", "}": "{" };

        lines.forEach((line, index) => {
            let quote = null;

            for (let i = 0; i < line.length; i++) {
                const ch = line[i];

                if ((ch === '"' || ch === "'") &&
                    line[i - 1] !== "\\") {
                    quote = quote === ch ? null : quote || ch;
                    continue;
                }

                if (quote) continue;

                if (ch === "/" && line[i + 1] === "/") break;

                if ("([{".includes(ch)) {
                    stack.push({ ch, line: index + 1 });
                } else if (")]}".includes(ch)) {
                    if (!stack.length || stack[stack.length - 1].ch !== pairs[ch]) {
                        addError(
                            index + 1,
                            `Unexpected closing bracket ${ch}.`,
                            "The closing bracket does not match an opening bracket.",
                            "Check the opening and closing brackets on this line."
                        );
                    } else {
                        stack.pop();
                    }
                }
            }
        });

        stack.forEach(item => {
            addError(
                item.line,
                `Opening bracket ${item.ch} has no matching closing bracket.`,
                "The bracket structure is incomplete.",
                "Add the correct closing bracket at the appropriate position."
            );
        });
    }

    checkBrackets();

    if (lang.includes("python")) {
        lines.forEach((line, index) => {
            const clean = line.trim();

            if (!clean || clean.startsWith("#")) return;

            if (/^\s*print\s+[^ (]/.test(line)) {
                addError(
                    index + 1,
                    "Incorrect print statement.",
                    "Python 3 uses print() as a function.",
                    "Use print(\"Hello\") instead of print \"Hello\"."
                );
            }

            if (/^\s*(if|elif|else|for|while|def|class|try|except)\b/.test(line)
                && !clean.endsWith(":")) {
                addError(
                    index + 1,
                    "Missing colon.",
                    "This Python statement requires a colon at the end.",
                    "Add : at the end of the statement."
                );
            }

            if (/\t/.test(line) && / {4}/.test(line)) {
                addError(
                    index + 1,
                    "Mixed tabs and spaces.",
                    "Mixing indentation styles can cause Python indentation errors.",
                    "Use spaces consistently, preferably four spaces per indentation level."
                );
            }

            if (/^\s*def\s+\w+\s*\([^)]*$/.test(line)) {
                addError(
                    index + 1,
                    "Incomplete function declaration.",
                    "The function parameter list is not closed.",
                    "Complete the parameter list and add a closing parenthesis."
                );
            }
        });
    }

    if (lang === "c" || lang.includes("c programming")) {
        if (!/\bmain\s*\(/.test(code)) {
            addError(
                1,
                "Main function not found.",
                "A standard C program needs a main function as its entry point.",
                "Add int main(void) { ... }."
            );
        }

        if (/\bprintf\s*\(/.test(code) &&
            !/#include\s*<stdio\.h>/.test(code)) {
            addError(
                1,
                "stdio.h header may be missing.",
                "printf() is declared in the standard input/output header.",
                "Add #include <stdio.h> at the beginning."
            );
        }

        lines.forEach((line, index) => {
            const clean = line.trim();

            if (!clean || clean.startsWith("#") ||
                clean.startsWith("//") || clean.startsWith("/*") ||
                clean.startsWith("*")) return;

        if (
    /^(int|float|double|char|return|printf|scanf)\b/.test(clean) &&
    !/[;{}]\s*(\/\/.*)?$/.test(clean) &&
    !/^(int|void|float|double|char)\s+\w+\s*\([^;]*\)\s*$/.test(clean)
) {
    addError(
        index + 1,
        "Possible missing semicolon.",
        "This statement appears to be missing its terminating semicolon.",
        "Add ; at the end of the statement."
    );
}

if (/^void\s+main\s*\(/.test(clean)) {
    addError(
        index + 1,
        "Non-standard main function return type.",
        "Standard hosted C programs should normally use int main().",
        "Use int main(void) and return 0 at the end."
    );
}
});
}

    if (lang === "java") {
        if (!/\bclass\s+\w+/.test(code)) {
            addError(
                1,
                "Class declaration not found.",
                "Java code must declare a class or another valid top-level type.",
                "Add a class declaration, for example: class Main { ... }."
            );
        }

        lines.forEach((line, index) => {
            const clean = line.trim();

            if (
                (clean.startsWith("System.out.println(") ||
                 clean.startsWith("System.out.print(")) &&
                !clean.endsWith(";")
            ) {
                addError(
                    index + 1,
                    "Missing semicolon.",
                    "Java statements must end with a semicolon.",
                    "Add ; at the end of the print statement."
                );
            }

            if (/^\s*(int|double|float|char|boolean|String)\s+\w+\s*=/.test(line)
                && !/[;{]\s*$/.test(clean)) {
                addError(
                    index + 1,
                    "Possible missing semicolon.",
                    "A Java variable declaration normally ends with a semicolon.",
                    "Add ; at the end of the declaration."
                );
            }
        });
    }

    return {
        errors,
        correctedCode: null
    };
}

async function checkCode() {
    const language = document.getElementById("code-language")?.value || "Python";
    const code = document.getElementById("code-editor")?.value || "";
    const result = document.getElementById("code-result");

    if (!code.trim()) {
        showMessage(result, "Please paste your code first.", "error");
        return;
    }

    result.innerHTML = "<div class='card'>Checking your code...</div>";

    const analysis = offlineCodeCheck(language, code);
    const errors = analysis.errors;

    result.innerHTML = `
        <div class="card">
            <h2>Code Detection Results</h2>

            ${
                errors.length
                ? `
                    <h3 style="color:#dc2626;">${errors.length} Possible Issue(s) Found</h3>

                    ${errors.map(error => `
                        <div style="padding:12px;margin:12px 0;border-left:4px solid #dc2626;background:#fff1f2;border-radius:8px;">
                            <h3 style="color:#dc2626;">Line ${error.line}: ${escapeHTML(error.message)}</h3>
                            <p><strong>Why:</strong> ${escapeHTML(error.reason)}</p>
                            <p><strong>How to fix:</strong> ${escapeHTML(error.fix)}</p>
                        </div>
                    `).join("")}

                    <h3>Original Code</h3>
                    <pre style="white-space:pre-wrap;overflow-x:auto;">${escapeHTML(code)}</pre>
                `
                : `
                    <h3 style="color:#16a34a;">No Basic Issues Detected</h3>
                    <p>Our offline checker did not find any of the errors it currently checks for.</p>
                    <p>This does not guarantee that the program is fully correct.</p>
                `
            }

            <p style="margin-top:15px;">
                <strong>Note:</strong> This is static code checking. It does not compile or execute C, Python or Java programs.
            </p>
        </div>
    `;
}


function clearCode() {
    const editor = document.getElementById("code-editor");
    const result = document.getElementById("code-result");

    if (editor) editor.value = "";
    if (result) result.innerHTML = "";
}

/* ==========================================
   DASHBOARD
========================================== */

function renderDashboard() {
    const page = document.getElementById("dashboard");
    if (!page) return;

    const existing = page.querySelector("#dashboard-content");
    if (!existing) return;

    existing.innerHTML = `
        <div class="subject-grid">
            <div class="card">
                <h3>Saved Notes</h3>
                <h2>${savedNotes.length}</h2>
            </div>
            <div class="card">
                <h3>Studied Topics</h3>
                <h2>${studiedTopics.length}</h2>
            </div>
            <div class="card">
                <h3>Available Subjects</h3>
                <h2>5</h2>
            </div>
        </div>
    `;
}

/* ==========================================
   SETTINGS
========================================== */

function renderSettings() {
    const theme = document.getElementById("theme-select");

    if (theme) {
        theme.value = document.body.classList.contains("dark-theme")
            ? "dark"
            : "light";
    }
}

function saveTheme() {
    const theme = document.getElementById("theme-select")?.value;

    document.body.classList.toggle("dark-theme", theme === "dark");

    localStorage.setItem("campus_theme", theme || "light");
}

/* ==========================================
   EVENT LISTENERS
========================================== */

document.addEventListener("click", event => {
    const navButton = event.target.closest("[data-page]");

    if (navButton) {
        showPage(navButton.dataset.page);
    }

    if (event.target.closest("#topic-search-btn")) {
        searchTopics();
    }

    if (event.target.closest("#search-btn")) {
        globalSearch();
    }

    if (event.target.closest("#generate-notes")) {
        generateNotes();
    }

    if (event.target.closest("#assistant-send")) {
        askAssistant();
    }

    if (event.target.closest("#create-quiz")) {
        createQuiz();
    }

    if (event.target.closest("#check-code")) {
        checkCode();
    }

    if (event.target.closest("#clear-code")) {
        clearCode();
    }

    if (event.target.closest("#save-theme")) {
        saveTheme();
    }

    const subjectCard = event.target.closest(".subject-card[data-subject]");

    if (subjectCard) {
        selectedSubject = subjectCard.dataset.subject;
        showPage("subjects");
    }
});

document.addEventListener("change", event => {
    if (event.target.id === "language") {
        changeLanguage(event.target.value);
    }

    if (event.target.id === "academic-year") {
        selectedYear = event.target.value;
        localStorage.setItem("campus_year", selectedYear);
    }
});

document.addEventListener("keydown", event => {
    if (
        event.target.id === "topic-search" &&
        event.key === "Enter"
    ) {
        searchTopics();
    }

    if (
        event.target.id === "global-search" &&
        event.key === "Enter"
    ) {
        globalSearch();
    }
});

/* ==========================================
   START CAMPUS LEARN
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    applyLanguage();

    const savedTheme = localStorage.getItem("campus_theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-theme");
    }

    showPage("home");

    displaySavedNotes();

    console.log("Campus Learn loaded successfully!");
});
// =====================================
// CAMPUS LEARN SETTINGS
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const themeSelect = document.getElementById("theme-select");
    const languageSelect = document.getElementById("settings-language");
    const textSizeSelect = document.getElementById("text-size");
    const saveButton = document.getElementById("save-theme");
    const resetButton = document.getElementById("reset-settings");

    function loadSettings() {
        const theme = localStorage.getItem("campus_theme") || "light";
        const size = localStorage.getItem("campus_text_size") || "medium";
        const language = localStorage.getItem("campus_language") || "English";

        if (themeSelect) themeSelect.value = theme;
        if (textSizeSelect) textSizeSelect.value = size;

        if (languageSelect) {
            languageSelect.value =
                language === "English" ? "english" :
                language === "Telugu" ? "telugu" :
                language === "English + Telugu" ? "both" : "english";
        }

        document.body.classList.toggle("dark-theme", theme === "dark");
        document.body.style.fontSize =
            size === "small" ? "14px" :
            size === "large" ? "19px" : "16px";
    }

    if (saveButton) {
        saveButton.addEventListener("click", () => {

            const theme = themeSelect?.value || "light";
            const size = textSizeSelect?.value || "medium";
            const language = languageSelect?.value || "english";

            localStorage.setItem("campus_theme", theme);
            localStorage.setItem("campus_text_size", size);

            const languageValue =
                language === "telugu" ? "Telugu" :
                language === "both" ? "English + Telugu" : "English";

            localStorage.setItem("campus_language", languageValue);

            if (themeSelect) {
                document.body.classList.toggle("dark-theme", theme === "dark");
            }

            document.body.style.fontSize =
                size === "small" ? "14px" :
                size === "large" ? "19px" : "16px";

            alert("Settings saved successfully!");
        });
    }

    if (resetButton) {
        resetButton.addEventListener("click", () => {

            if (!confirm("Reset all settings to default?")) return;

            localStorage.setItem("campus_theme", "light");
            localStorage.setItem("campus_text_size", "medium");
            localStorage.setItem("campus_language", "English");

            loadSettings();
            alert("Settings restored to default!");
        });
    }

    loadSettings();
});
// ======================================
// CAMPUS LEARN - SETTINGS FIX
// Only Settings are handled here.
// Other features are not changed.
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    const themeSelect = document.getElementById("theme-select");
    const languageSelect = document.getElementById("settings-language");
    const textSizeSelect = document.getElementById("text-size");

    let saveButton = document.getElementById("save-theme");
    let resetButton = document.getElementById("reset-settings");

    // Remove old button listeners without affecting other features
    if (saveButton) {
        const newSaveButton = saveButton.cloneNode(true);
        saveButton.replaceWith(newSaveButton);
        saveButton = newSaveButton;
    }

    if (resetButton) {
        const newResetButton = resetButton.cloneNode(true);
        resetButton.replaceWith(newResetButton);
        resetButton = newResetButton;
    }

    function loadSettings() {
        const theme = localStorage.getItem("campus_theme") || "light";
        const size = localStorage.getItem("campus_text_size") || "medium";
        const language = localStorage.getItem("campus_language") || "English";

        if (themeSelect) themeSelect.value = theme;
        if (textSizeSelect) textSizeSelect.value = size;

        if (languageSelect) {
            languageSelect.value =
                language === "Telugu" ? "telugu" :
                language === "English + Telugu" ? "both" :
                "english";
        }

        document.body.classList.toggle(
            "dark-theme",
            theme === "dark"
        );

        document.body.style.fontSize =
            size === "small" ? "14px" :
            size === "large" ? "19px" : "16px";
    }

    function saveSettings() {
        const theme = themeSelect?.value || "light";
        const size = textSizeSelect?.value || "medium";
        const language = languageSelect?.value || "english";

        const languageValue =
            language === "telugu" ? "Telugu" :
            language === "both" ? "English + Telugu" :
            "English";

        localStorage.setItem("campus_theme", theme);
        localStorage.setItem("campus_text_size", size);
        localStorage.setItem("campus_language", languageValue);

        document.body.classList.toggle(
            "dark-theme",
            theme === "dark"
        );

        document.body.style.fontSize =
            size === "small" ? "14px" :
            size === "large" ? "19px" : "16px";

        // Synchronize the home language selector
        const homeLanguage = document.getElementById("language");

        if (homeLanguage) {
            homeLanguage.value = languageValue;
        }

        if (typeof selectedLanguage !== "undefined") {
            selectedLanguage = languageValue;
        }

        if (typeof applyLanguage === "function") {
            applyLanguage();
        }

        alert("Settings saved successfully!");
    }

    if (saveButton) {
        saveButton.addEventListener("click", saveSettings);
    }

    if (resetButton) {
        resetButton.addEventListener("click", function () {

            if (!confirm("Reset settings to default?")) return;

            localStorage.setItem("campus_theme", "light");
            localStorage.setItem("campus_text_size", "medium");
            localStorage.setItem("campus_language", "English");

            loadSettings();

            const homeLanguage = document.getElementById("language");

            if (homeLanguage) {
                homeLanguage.value = "English";
            }

            if (typeof selectedLanguage !== "undefined") {
                selectedLanguage = "English";
            }

            if (typeof applyLanguage === "function") {
                applyLanguage();
            }

            alert("Settings restored to default!");
        });
    }

    loadSettings();
});
// ==========================================
// CAMPUS LEARN - WEBSITE LANGUAGE TRANSLATION
// Only visible interface text is translated.
// Notes, Quiz and Code Lab logic is untouched.
// ==========================================

const campusTranslations = {
    "Home": ["హోమ్", "Home"],
    "Subjects": ["సబ్జెక్టులు", "Subjects"],
    "AI Assistant": ["AI సహాయకుడు", "AI Assistant"],
    "Notes": ["నోట్స్", "Notes"],
    "Quiz": ["క్విజ్", "Quiz"],
    "Code Lab": ["కోడ్ ల్యాబ్", "Code Lab"],
    "Dashboard": ["డాష్‌బోర్డ్", "Dashboard"],
    "Settings": ["సెట్టింగ్స్", "Settings"],

    "Welcome to Campus Learn": ["క్యాంపస్ లెర్న్‌కు స్వాగతం", "Campus Learn ki Swagatham"],
    "Learn. Understand. Grow.": ["నేర్చుకోండి. అర్థం చేసుకోండి. ఎదగండి.", "Nerchukondi. Artham Chesukondi. Edagandi."],
    "Your Smart AI Learning Platform": ["మీ స్మార్ట్ AI లెర్నింగ్ ప్లాట్‌ఫారమ్", "Mee Smart AI Learning Platform"],
    "Explore Subjects →": ["సబ్జెక్టులను చూడండి →", "Subjects chudandi →"],
    "Academic Year": ["విద్యా సంవత్సరం", "Academic Year"],
    "Language": ["భాష", "Bhaasha"],
    "Explore Your Subjects": ["మీ సబ్జెక్టులను చూడండి", "Mee Subjects chudandi"],
    "Explore Computer Science": ["కంప్యూటర్ సైన్స్ నేర్చుకోండి", "Computer Science nerchukondi"],
    "Learn Programming Basics": ["ప్రోగ్రామింగ్ ప్రాథమికాలు నేర్చుకోండి", "Programming basics nerchukondi"],
    "Master Python Programming": ["పైథాన్ ప్రోగ్రామింగ్ నేర్చుకోండి", "Python Programming nerchukondi"],
    "Learn Java Development": ["జావా డెవలప్‌మెంట్ నేర్చుకోండి", "Java Development nerchukondi"],
    "Explore the World of AI": ["AI ప్రపంచాన్ని తెలుసుకోండి", "AI prapanchanni telusukondi"],
    "Search Anything": ["ఏదైనా వెతకండి", "Edaina search cheyyandi"],
    "Find subjects, topics and learning content.": ["సబ్జెక్టులు, టాపిక్స్ మరియు పాఠ్యాంశాలను కనుగొనండి.", "Subjects, topics mariyu learning content vetakandi"],
    "Search": ["వెతకండి", "Search cheyyandi"],
    "Explore Subjects": ["సబ్జెక్టులను చూడండి", "Subjects chudandi"],
    "Select a subject to explore its topics.": ["టాపిక్స్ చూడటానికి ఒక సబ్జెక్టును ఎంచుకోండి.", "Topics chudataniki oka subject select cheyyandi"],

    "AI Study Assistant": ["AI స్టడీ అసిస్టెంట్", "AI Study Assistant"],
    "Ask questions about your subjects and topics.": ["మీ సబ్జెక్టులు మరియు టాపిక్స్ గురించి ప్రశ్నలు అడగండి.", "Mee subjects mariyu topics gurinchi questions adagandi"],
    "Select Subject": ["సబ్జెక్టును ఎంచుకోండి", "Subject select cheyyandi"],
    "Your Question": ["మీ ప్రశ్న", "Mee question"],
    "Ask Campus Learn AI": ["Campus Learn AI ని అడగండి", "Campus Learn AI ni adagandi"],

    "Study Notes": ["స్టడీ నోట్స్", "Study Notes"],
    "Generate notes according to your subject and topic.": ["మీ సబ్జెక్టు మరియు టాపిక్ ప్రకారం నోట్స్ తయారు చేసుకోండి.", "Mee subject mariyu topic prakaram notes tayaru chesukondi"],
    "Topic Name": ["టాపిక్ పేరు", "Topic peru"],
    "Notes Format": ["నోట్స్ ఫార్మాట్", "Notes format"],
    "Generate Notes": ["నోట్స్ తయారు చేయండి", "Notes tayaru cheyyandi"],
    "Saved Notes": ["సేవ్ చేసిన నోట్స్", "Save chesina Notes"],

    "Knowledge Quiz": ["జ్ఞాన క్విజ్", "Knowledge Quiz"],
    "Test your knowledge with five questions.": ["ఐదు ప్రశ్నలతో మీ జ్ఞానాన్ని పరీక్షించుకోండి.", "Aidhu questions tho mee knowledge test chesukondi"],
    "Topic (Optional)": ["టాపిక్ (ఐచ్ఛికం)", "Topic (Optional)"],
    "Difficulty": ["కష్టం స్థాయి", "Difficulty level"],
    "Start Quiz": ["క్విజ్ ప్రారంభించండి", "Quiz start cheyyandi"],

    "Check your code for possible errors.": ["మీ కోడ్‌లో తప్పులను తనిఖీ చేయండి.", "Mee code lo errors check cheyyandi"],
    "Programming Language": ["ప్రోగ్రామింగ్ భాష", "Programming language"],
    "Write or Paste Your Code": ["మీ కోడ్ రాయండి లేదా పేస్ట్ చేయండి", "Mee code rayandi leda paste cheyyandi"],
    "🔍 Check My Code": ["🔍 నా కోడ్‌ను తనిఖీ చేయండి", "🔍 Naa code check cheyyandi"],
    "Clear Code": ["కోడ్ తొలగించండి", "Code clear cheyyandi"],

    "My Learning Dashboard": ["నా లెర్నింగ్ డాష్‌బోర్డ్", "Naa Learning Dashboard"],
    "Track your learning progress.": ["మీ చదువు పురోగతిని చూడండి.", "Mee learning progress chudandi"],

    "Appearance": ["రూపం", "Appearance"],
    "Choose Theme": ["థీమ్ ఎంచుకోండి", "Theme select cheyyandi"],
    "Light Theme": ["లైట్ థీమ్", "Light Theme"],
    "Dark Theme": ["డార్క్ థీమ్", "Dark Theme"],
    "Language Settings": ["భాష సెట్టింగ్స్", "Language Settings"],
    "Choose Language": ["భాషను ఎంచుకోండి", "Bhaasha select cheyyandi"],
    "Text Size": ["అక్షరాల పరిమాణం", "Text Size"],
    "Choose Text Size": ["అక్షరాల పరిమాణాన్ని ఎంచుకోండి", "Text Size select cheyyandi"],
    "Small": ["చిన్నది", "Small"],
    "Medium": ["మధ్యస్థం", "Medium"],
    "Large": ["పెద్దది", "Large"],
    "About Campus Learn": ["Campus Learn గురించి", "Campus Learn gurinchi"],
    "Help & Support": ["సహాయం", "Sahayam"],
    "Need help using Campus Learn?": ["Campus Learn ఉపయోగించడంలో సహాయం కావాలా?", "Campus Learn use cheyadaniki help kavala?"],
    "Reset Settings": ["సెట్టింగ్స్ రీసెట్ చేయండి", "Settings reset cheyyandi"],
    "Restore your default appearance and preferences.": ["మీ డిఫాల్ట్ సెట్టింగ్స్‌ను తిరిగి పొందండి.", "Mee default settings malli pondandi"],
    "💾 Save Settings": ["💾 సెట్టింగ్స్ సేవ్ చేయండి", "💾 Settings save cheyyandi"],

    "First Year": ["మొదటి సంవత్సరం", "First Year"],
    "Second Year": ["రెండవ సంవత్సరం", "Second Year"],
    "Third Year": ["మూడవ సంవత్సరం", "Third Year"],

    "Search Topics": ["టాపిక్స్ వెతకండి", "Topics search cheyyandi"],
    "Study Topic": ["టాపిక్ చదవండి", "Topic chadavandi"],
    "5 Lines": ["5 లైన్లు", "5 Lines"],
    "Short Answer": ["చిన్న సమాధానం", "Short Answer"],
    "5-Mark Answer": ["5 మార్కుల సమాధానం", "5 Marks Answer"],
    "10-Mark Answer": ["10 మార్కుల సమాధానం", "10 Marks Answer"],
    "One Page": ["ఒక పేజీ", "One Page"],
    "Two Pages": ["రెండు పేజీలు", "Two Pages"],
    "Detailed Explanation": ["వివరణాత్మక సమాధానం", "Detailed Explanation"]
};

const campusOriginalText = new WeakMap();

function translateCampusText(root = document) {
    const language =
        localStorage.getItem("campus_language") || "English";

    const mode =
        language === "Telugu" ? 0 :
        language === "English + Telugu" ? 1 : -1;

    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode(node) {
                if (!node.nodeValue.trim()) {
                    return NodeFilter.FILTER_REJECT;
                }

                const parent = node.parentElement;

                if (!parent) return NodeFilter.FILTER_REJECT;

                if (["SCRIPT", "STYLE", "TEXTAREA"].includes(parent.tagName)) {
                    return NodeFilter.FILTER_REJECT;
                }

                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );

    const nodes = [];

    while (walker.nextNode()) {
        nodes.push(walker.currentNode);
    }

    nodes.forEach(node => {
        if (!campusOriginalText.has(node)) {
            campusOriginalText.set(node, node.nodeValue);
        }

        const original = campusOriginalText.get(node);
        const cleanText = original.trim();

        let translated = original;

        if (mode === -1) {
            translated = original;
        } else if (campusTranslations[cleanText]) {
            const spacesBefore = original.match(/^\s*/)[0];
            const spacesAfter = original.match(/\s*$/)[0];

            translated =
                spacesBefore +
                campusTranslations[cleanText][mode] +
                spacesAfter;
        }

        if (node.nodeValue !== translated) {
            node.nodeValue = translated;
        }
    });

    // Translate placeholders
    document.querySelectorAll(
        "input[placeholder], textarea[placeholder]"
    ).forEach(element => {
        if (!element.dataset.originalPlaceholder) {
            element.dataset.originalPlaceholder = element.placeholder;
        }

        const original = element.dataset.originalPlaceholder;

        if (mode === -1) {
            element.placeholder = original;
        } else if (campusTranslations[original]) {
            element.placeholder = campusTranslations[original][mode];
        }
    });
}

// Replace the old language function without changing other features.
function applyLanguage() {
    const language = document.getElementById("language");

    if (language) {
        language.value =
            localStorage.getItem("campus_language") || "English";
    }

    const year = document.getElementById("academic-year");

    if (year && typeof selectedYear !== "undefined") {
        year.value = selectedYear;
    }

    const settingsLanguage =
        document.getElementById("settings-language");

    if (settingsLanguage) {
        const saved = localStorage.getItem("campus_language") || "English";

        settingsLanguage.value =
            saved === "Telugu" ? "telugu" :
            saved === "English + Telugu" ? "both" : "english";
    }

    document.documentElement.lang =
        localStorage.getItem("campus_language") === "Telugu"
            ? "te" : "en";

    translateCampusText();
}

// Translate newly displayed page content too.
document.addEventListener("DOMContentLoaded", function () {
    applyLanguage();

    const languageSelect = document.getElementById("language");

    if (languageSelect) {
        languageSelect.addEventListener("change", function () {
            selectedLanguage = this.value;
            localStorage.setItem("campus_language", this.value);
            applyLanguage();
        });
    }

    const observer = new MutationObserver(function () {
        translateCampusText();
    });

    observer.observe(document.getElementById("app") || document.body, {
        childList: true,
        subtree: true
    });
});