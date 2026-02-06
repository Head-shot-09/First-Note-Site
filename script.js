// ============================
// Settings (shared on all pages)
// ============================
const SETTINGS_STORAGE_KEY = "app_settings_v1";

function get_default_settings() {
    return {
        theme: "dark", // "dark" | "light"
        accent: "blue", // "blue" | "green" | "red"
        textSize: "medium", // "small" | "medium" | "large"
        fontFamily: "default", // "default" | "serif" | "mono"
        accountName: "Guest",
    };
}

function normalize_settings(raw) {
    const defaults = get_default_settings();
    const safe = (raw && typeof raw === "object") ? raw : {};

    const theme = (safe.theme === "light" || safe.theme === "dark") ? safe.theme : defaults.theme;
    const accent = (safe.accent === "green" || safe.accent === "red" || safe.accent === "blue") ? safe.accent : defaults.accent;
    const textSize = (safe.textSize === "small" || safe.textSize === "medium" || safe.textSize === "large") ? safe.textSize : defaults.textSize;
    const fontFamily = (safe.fontFamily === "serif" || safe.fontFamily === "mono" || safe.fontFamily === "default") ? safe.fontFamily : defaults.fontFamily;
    const accountName = (typeof safe.accountName === "string" && safe.accountName.trim() !== "")
        ? safe.accountName.trim().slice(0, 24)
        : defaults.accountName;

    return { theme, accent, textSize, fontFamily, accountName };
}

function load_settings() {
    try {
        const raw = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY));
        return normalize_settings(raw);
    } catch (e) {
        return get_default_settings();
    }
}

function save_settings(settings) {
    const normalized = normalize_settings(settings);
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
}

function apply_settings(settings) {
    const normalized = normalize_settings(settings);
    const body = document.body;
    if (!body) return normalized;

    body.classList.toggle("theme-dark", normalized.theme === "dark");
    body.classList.toggle("theme-light", normalized.theme === "light");

    body.classList.toggle("text-small", normalized.textSize === "small");
    body.classList.toggle("text-medium", normalized.textSize === "medium");
    body.classList.toggle("text-large", normalized.textSize === "large");

    body.classList.toggle("font-default", normalized.fontFamily === "default");
    body.classList.toggle("font-serif", normalized.fontFamily === "serif");
    body.classList.toggle("font-mono", normalized.fontFamily === "mono");

    const accent_map = {
        blue: "#4cc9f0",
        green: "#b5e48c",
        red: "#ee6055",
    };

    body.style.setProperty("--accent-color", accent_map[normalized.accent] || accent_map.blue);

    const accountNameEl = document.getElementById("account-name");
    if (accountNameEl) {
        accountNameEl.textContent = normalized.accountName || "Guest";
    }

    return normalized;
}

let app_settings = load_settings();
app_settings = apply_settings(app_settings);

// ============================
// Notes app (index page only)
// ============================

// The button to add a page and Take the user input
let add_page = null;
let submit_content = null;
let cancel_content = null;

//  To display error message
let error_msg = null;

//  The container of notes and all pages
let pages_container = null;
let note_container = null;

//  User input, both title , its content and more navigation
let title_element = null;
let content_element = null;
let navigation_element = null;

//  Main note block, stores all of the notes in local storage.
let note_book = [];

//  Checks if we in the home page or in a selected note
let is_home_page = true;    //  Default is home page;

function init_notes_page() {
    add_page = document.getElementById("plus-page");
    submit_content = document.getElementById("submit");
    cancel_content = document.getElementById("cancel");

    error_msg = document.getElementById("error-label");

    pages_container = document.getElementById("pages-container");
    note_container = document.getElementById("note-container");

    title_element = document.getElementById("title-input");
    content_element = document.getElementById("user-input");
    navigation_element = document.getElementById("home-nav");

    if (!pages_container || !title_element || !content_element || !submit_content || !cancel_content || !navigation_element || !error_msg) {
        return;
    }

    //  Hides the options until the add page button is pressed
    title_element.style.display = "none";
    content_element.style.display = "none";
    submit_content.style.display = "none";
    cancel_content.style.display = "none";

    //  Button buttoning
    cancel_content.onclick = cancel_note;
    submit_content.onclick = submit_note;

    note_book = load_notes();
    display_note();
}

if (document.getElementById("pages-container")) {
    init_notes_page();
}

function init_settings_page() {
    const settingsContainer = document.getElementById("settings-container");
    if (!settingsContainer) return;

    const accountNameInput = document.getElementById("settings-account-name");
    const saveAccountBtn = document.getElementById("settings-save-account");
    const themeRadios = document.querySelectorAll('input[name="theme"]');
    const accentButtons = document.querySelectorAll(".accent-option");
    const fontSelect = document.getElementById("settings-font-family");
    const textSizeRadios = document.querySelectorAll('input[name="textSize"]');
    const resetBtn = document.getElementById("settings-reset");

    function sync_controls(settings) {
        const s = normalize_settings(settings);

        if (accountNameInput) accountNameInput.value = s.accountName || "Guest";

        themeRadios.forEach(r => {
            r.checked = (r.value === s.theme);
        });

        if (fontSelect) fontSelect.value = s.fontFamily;

        textSizeRadios.forEach(r => {
            r.checked = (r.value === s.textSize);
        });

        accentButtons.forEach(btn => {
            btn.classList.toggle("is-active", btn.dataset.accent === s.accent);
        });
    }

    sync_controls(app_settings);

    themeRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            app_settings.theme = e.target.value;
            app_settings = apply_settings(save_settings(app_settings));
            sync_controls(app_settings);
        });
    });

    textSizeRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            app_settings.textSize = e.target.value;
            app_settings = apply_settings(save_settings(app_settings));
            sync_controls(app_settings);
        });
    });

    if (fontSelect) {
        fontSelect.addEventListener("change", (e) => {
            app_settings.fontFamily = e.target.value;
            app_settings = apply_settings(save_settings(app_settings));
            sync_controls(app_settings);
        });
    }

    accentButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            app_settings.accent = btn.dataset.accent || "blue";
            app_settings = apply_settings(save_settings(app_settings));
            sync_controls(app_settings);
        });
    });

    function save_account_name() {
        if (!accountNameInput) return;
        app_settings.accountName = accountNameInput.value;
        app_settings = apply_settings(save_settings(app_settings));
        sync_controls(app_settings);
    }

    if (saveAccountBtn) {
        saveAccountBtn.addEventListener("click", save_account_name);
    }

    if (accountNameInput) {
        accountNameInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                save_account_name();
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            localStorage.removeItem(SETTINGS_STORAGE_KEY);
            app_settings = apply_settings(save_settings(get_default_settings()));
            sync_controls(app_settings);
        });
    }
}

if (document.getElementById("settings-container")) {
    init_settings_page();
}

// Adds a note
function add_note(){
    //  Makes sure to clear the inputs
    title_element.value = "";
    content_element.value = "";

    //  Showes all the options for note making 
    submit_content.style.display = "inline";
    cancel_content.style.display = "inline";

    title_element.style.display = "block";
    content_element.style.display = "block";

    //  Gives the user the option to add list
    
}

// Takes the value from the title input and content textarea 
function submit_note(){
    // The contents of the new page and
    //  assinging the title and the content at last 
    let title = title_element.value.trim();
    let content = content_element.value.trim();

    if(title == "" || content == ""){
        error_msg.textContent = "Atleast write a letter before saving idiot.";
        return;
    }
        // Creates a new page
    let new_page = {
        "id" : Date.now(),
        "title" : title,
        "content" : content,
        "list" : []
    }
        //Adds the new page to the array "note_book"
    note_book.push(new_page);

    error_msg.textContent = "";
    
        //Saves the new page into the local storage
    save_note(note_book);
        //  Displays the page using html elements 
    render_new_page();
    render_new_button();
        // Disables all the options again
    cancel_note();
    console.log(load_notes());
}

//  To cancel your note making
function cancel_note(){
    //  Clears the input and textarea and the error msg
    title_element.value = "";
    content_element.value = "";
    error_msg.textContent = "";

    //  Hides the buttons again
    submit_content.style.display = "none";
    cancel_content.style.display = "none";
    title_element.style.display = "none";
    content_element.style.display = "none";
}

// Renders the buttons each note on the side for easier access
function render_button(){
    //  Will apply the method to all the elements of the array 
    note_book.forEach(note => {
            //  Making a new button in order to select the note edit it 
        const new_li = document.createElement("li");

        new_li.innerHTML = `
            <button data-note-id ="${note.id}" class="page-button" data-action="main-page">${note.title}</button>
        `;    

        new_li.classList.add("nav-options");
        new_li.classList.add("title-button");
        new_li.dataset.noteId = note.id;
        navigation_element.appendChild(new_li);
    }); 
}

//  Renders and displays all the pages of the note book array
function render_note(){
    note_book.forEach(note => {
        const new_section = document.createElement("section");
            // Displaying the data with their respective tags
        new_section.innerHTML = `
            <h2 class= "title"  >${note.title}  </h2> 
            <p  class= "content">${note.content}</p>

        <div data-note-id = "${note.id}" class = "page">
            <button class="page-options" data-action = "list"> List</button>
            <button class="page-options" data-action = "edit" >Edit</button>
            <button class="page-options" data-action = "delete" >Delete Note</button>
        </div>

    `;
    
        new_section.classList.add("pages");
        new_section.id = note.id;
        pages_container.appendChild(new_section); 
    })
}
// Renders all of your list that you saved..
function render_list(){
    note_book.forEach(note => {
        const new_section = document.getElementById(String(note.id));
        //  A div element to store all the lists
        const list_container = document.createElement("div");
        const list_unit_container = document.createElement("ul");

        list_unit_container.classList.add("list-unit-container");
        list_unit_container.dataset.noteId = note.id;
    //  Checks whether an its an array or not to avoid an error

    if(Array.isArray(note.list)){
        //  An index to make all the ids of each list unique
        let list_index = 0;
        note.list.forEach(list_element => {
                list_index += 1;
                let checkbox_label_id = `list-${note.id}-list-number${list_index}`
                
                //  Stores a pair of checkbox-list
                
                const list_unit = document.createElement("li");

                list_unit.classList.add("list-unit");
                list_unit.dataset.noteId = note.id;
                //  An input in the form of checkbox
                const list_checkbox = document.createElement("input");
                //  Label which to be connected to an input
                const list_text = document.createElement("label");
                //  To delete that list
                const list_del_btn = document.createElement("button");

                list_unit.classList.add("list-block");

                list_text.classList.add("list-element")
                list_text.classList.add("list-text");
                list_text.htmlFor = checkbox_label_id
                list_text.dataset.noteId = note.id;
                list_text.textContent = list_element.list_string;

                list_checkbox.classList.add("list-element")
                list_checkbox.classList.add("list-checkbox");
                list_checkbox.type = "checkbox";
                list_checkbox.id = checkbox_label_id
                list_checkbox.dataset.noteId = note.id;
                list_checkbox.checked = list_element.checked;

                list_del_btn.classList.add("list-element");
                list_del_btn.classList.add("list-del-btn");
                list_del_btn.textContent = "x";
                list_del_btn.name = "List delete";
                list_del_btn.dataset.noteId = note.id;
                list_del_btn.dataset.action = "delete-list";

                list_unit.appendChild(list_checkbox);
                list_unit.appendChild(list_text);
                list_unit.appendChild(list_del_btn);

                list_unit_container.appendChild(list_unit)
                list_container.appendChild(list_unit_container);
            })

            //  Resetting the index
            list_index = 0;
        }

        new_section.appendChild(list_container);
    })
    
}

//  Adds a new button to the side bar
function render_new_button(){
    const last_note= note_book[note_book.length - 1];
    //  Making a new button in order to select the note edit it 
    const new_li = document.createElement("li");

    new_li.innerHTML = `
        <button data-note-id ="${last_note.id}" class="page-button" data-action="main-page">${last_note.title}</button>
    `;    
    

    new_li.classList.add("nav-options");
    new_li.classList.add("title-button");
    new_li.dataset.noteId = last_note.id;
    navigation_element.appendChild(new_li);  
}
//  Adds a new page to the main screen
function render_new_page(){

    const last_note= note_book[note_book.length - 1];

    const new_section = document.createElement("section");
            // Displaying the data with their respective tags
    new_section.innerHTML = `
        <h2 id="${last_note.id}" class= "title">${last_note.title}</h2> 
        <p id="${last_note.id}" class= "content">${last_note.content}</p>

       <div data-note-id = "${last_note.id}" class="page">
            <button class="page-options" data-action = "list" >List</button>
            <button class="page-options" data-action = "edit" >Edit</button>
            <button class="page-options" data-action = "delete" >Delete Note</button>
        </div>
    `;

    const list_container = document.createElement("div");
    const list_unit_container = document.createElement("ul");

    if(Array.isArray(last_note.list)){
        //  An index to make all the ids of each list unique
        let list_index = 0;
        last_note.list.forEach(list_element => {
            list_index += 1;
            let checkbox_label_id = `list-${last_note.id}-list-number${list_index}`
            
            //  Stores a pair of checkbox-list
            const list_unit = document.createElement("li");
            //  An input in the form of checkbox
            const list_checkbox = document.createElement("input");
            //  Label which to be connected to an input
            const list_text = document.createElement("label");

            list_unit.style.display = "block";
            list_unit.classList.add("list-block");

            list_checkbox.classList.add("list-element")
            list_text.htmlFor = checkbox_label_id
            list_text.textContent = list_element.list_string;

            list_checkbox.classList.add("list-element")
            list_checkbox.type = "checkbox";
            list_checkbox.id = checkbox_label_id
            list_checkbox.checked = list_element.checked;

            list_unit.appendChild(list_checkbox);
            list_unit.appendChild(list_text);

            list_unit_container.appendChild(list_unit)
            list_container.appendChild(list_unit_container);
        })

        //  Resetting the index
        list_index = 0;
    }


    new_section.classList.add("pages");
    new_section.id = last_note.id;
    pages_container.appendChild(new_section); 
}
//  Adds a new list to the main screen
function render_new_list(){
    const last_note= note_book[note_book.length - 1];
    const new_section = document.getElementById(String(last_note.id));

     //  A div element to store all the lists
    const list_container = document.createElement("div");
    const list_unit_container = document.createElement("ul");

    list_unit_container.classList.add("list-unit-container");
    list_unit_container.dataset.noteId = last_note.id;
    //  Checks whether an its an array or not to avoid an error

    if(Array.isArray(note.list)){
        //  An index to make all the ids of each list unique
        let list_index = 0;
        note.list.forEach(list_element => {
            list_index += 1;
            let checkbox_label_id = `list-${note.id}-list-number${list_index}`
            
            //  Stores a pair of checkbox-list
            
            const list_unit = document.createElement("li");

            list_unit.classList.add("list-unit");
            list_unit.dataset.noteId = last_note.id;
            //  An input in the form of checkbox
            const list_checkbox = document.createElement("input");
            //  Label which to be connected to an input
            const list_text = document.createElement("label");

            //  To delete that list
            const list_del_btn = document.createElement("button");

            list_unit.classList.add("list-block");

            list_text.classList.add("list-element")
            list_text.classList.add("list-text");
            list_text.htmlFor = checkbox_label_id
            list_text.dataset.noteId = note.id;
            list_text.textContent = list_element.list_string;

            list_checkbox.classList.add("list-element")
            list_checkbox.classList.add("list-checkbox");
            list_checkbox.type = "checkbox";
            list_checkbox.id = checkbox_label_id
            list_checkbox.dataset.noteId = note.id;
            list_checkbox.checked = list_element.checked;

            list_del_btn.classList.add("list-element");
            list_del_btn.classList.add("list-del-btn");
            list_del_btn.textContent = "x";
            list_del_btn.name = "List delete";
            list_del_btn.dataset.noteId = note.id;
            list_del_btn.dataset.action = "delete-list";

            list_unit.appendChild(list_checkbox);
            list_unit.appendChild(list_text);
            list_unit.appendChild(list_del_btn);

            list_unit_container.appendChild(list_unit)
            list_container.appendChild(list_unit_container);
        })

        //  Resetting the index
        list_index = 0;
    }

        new_section.appendChild(list_container);
}

// Renders and displays the page I want it to display
function render_page(note){ 
    pages_container.innerHTML = "";
   let new_section = document.createElement("section");
   
   new_section.innerHTML = `
        <h2 id="${note.id}" class= "title">${note.title}</h2> 
        <p id="${note.id}" class= "content">${note.content}</p>

        <div data-note-id = "${note.id}" class = "page">
            <button class="page-options" data-action = "list"> List</button>
            <button class="page-options" data-action = "edit" >Edit</button>
            <button class="page-options" data-action = "delete" >Delete Note</button>
        </div>
    `

    new_section.classList.add("pages");
    new_section.id = note.id;
    pages_container.appendChild(new_section); 
}
//  Renders and displays the list I want it to display
function render_list_item(note){
    const new_section = document.getElementById(String(note.id));
    //  A div element to store all the lists
    const list_container = document.createElement("div");
    const list_unit_container = document.createElement("ul");

    list_unit_container.classList.add("list-unit-container");
    list_unit_container.dataset.noteId = note.id;
    //  Checks whether an its an array or not to avoid an error

    if(Array.isArray(note.list)){
        //  An index to make all the ids of each list unique
        let list_index = 0;
        note.list.forEach(list_element => {
            list_index += 1;
            let checkbox_label_id = `list-${note.id}-list-number${list_index}`
            
            //  Stores a pair of checkbox-list
            
            const list_unit = document.createElement("li");

            list_unit.classList.add("list-unit");
            list_unit.dataset.noteId = note.id;
            //  An input in the form of checkbox
            const list_checkbox = document.createElement("input");
            //  Label which to be connected to an input
            const list_text = document.createElement("label");

            //  To delete that list
            const list_del_btn = document.createElement("button");

            list_unit.classList.add("list-block");

            list_text.classList.add("list-element")
            list_text.classList.add("list-text");
            list_text.htmlFor = checkbox_label_id
            list_text.dataset.noteId = note.id;
            list_text.textContent = list_element.list_string;

            list_checkbox.classList.add("list-element")
            list_checkbox.classList.add("list-checkbox");
            list_checkbox.type = "checkbox";
            list_checkbox.id = checkbox_label_id
            list_checkbox.dataset.noteId = note.id;
            list_checkbox.checked = list_element.checked;

            list_del_btn.classList.add("list-element");
            list_del_btn.classList.add("list-del-btn");
            list_del_btn.textContent = "x";
            list_del_btn.name = "List delete";
            list_del_btn.dataset.noteId = note.id;
            list_del_btn.dataset.action = "delete-list";

            list_unit.appendChild(list_checkbox);
            list_unit.appendChild(list_text);
            list_unit.appendChild(list_del_btn);

            list_unit_container.appendChild(list_unit)
            list_container.appendChild(list_unit_container);
        })

        //  Resetting the index
        list_index = 0;
    }

    new_section.appendChild(list_container);
    pages_container.appendChild(new_section);
}


//  Makes sure that the notes which are made are visible even after refesh
function display_note(){
    error_msg.textContent = "";
    pages_container.innerHTML = "";
    document.querySelectorAll(".title-button").forEach(button => button.remove());
    if(note_book.length > 0){
        render_note();
        render_button();
        render_list();
    } else {
        return;
    }
}

//  Allows you to use Lists with checkboxes
function create_list(note_id){

    note_id = Number(note_id);

    let list_val = list_value(note_id);
    let checkbox_label_id = `list-${note_id}`;

    const section_page = document.getElementById(String(note_id));
    const list_element = section_page.querySelector(".input-list");
    const list_container = section_page.querySelector(".list-container");
    const list_unit = document.createElement("div");

    list_unit.style.display = "block";

    let new_list_checkbox = document.createElement("input");


    new_list_checkbox.classList.add("list-element");
    new_list_checkbox.type = "checkbox";
    new_list_checkbox.id = checkbox_label_id;

    let new_list = document.createElement("label");

    new_list.classList.add("list-text");
    new_list.htmlFor = checkbox_label_id;
    new_list.textContent = list_val;

    list_unit.appendChild(new_list_checkbox);
    list_unit.appendChild(new_list);
    list_container.appendChild(list_unit);

    for(let i=0; i < note_book.length; i++){
        if(note_id === note_book[i].id){
            note_book[i].list.push({
                list_string : list_val,
                checked : false
            });
            console.log("===");
            console.log("The added list is : " + list_val);
            break;
        }
    }
    list_element.value = "";
    save_note(note_book);
}

//  Creates the list
function list_input(note_id){

    note_id = Number(note_id);

    console.log("---");
    console.log("The List functions is being called");
    
    const section_page = document.getElementById(String(note_id));
    const list_container = document.createElement("div");
    
    list_container.classList.add("list-container");
    list_container.classList.add("page");
    list_container.dataset.noteId = note_id;
    list_container.style.display = "block";


    const input_list = document.createElement("input");
    
    input_list.classList.add("input-list");
    input_list.type = "text";
    input_list.placeholder = "Add a list..";
    input_list.dataset.noteId = note_id;

    const confirm_btn = document.createElement("button");

    confirm_btn.classList.add("list-button");
    confirm_btn.classList.add("page-options");
    confirm_btn.textContent = "Add";
    confirm_btn.dataset.noteId = note_id;
    confirm_btn.dataset.action = "add_list";

    const cancel_btn = document.createElement("button");

    cancel_btn.classList.add("list-button");
    cancel_btn.classList.add("page-options");
    cancel_btn.textContent = "Cancel";
    cancel_btn.dataset.noteId = note_id;
    cancel_btn.dataset.action = "cancel";

    list_container.appendChild(input_list);
    list_container.appendChild(confirm_btn);
    list_container.appendChild(cancel_btn);

    section_page.appendChild(list_container);
}

//  Gets the value of the inpwut and runs 
function list_value(note_id){
    note_id = Number(note_id);

    const section_page = document.getElementById(String(note_id));
    const list_element = section_page.querySelector(".input-list");

    return list_element.value.trim();
}
 

//  Cancels whatever's going on and comes back to home
function cancel(note_id){
    if(is_home_page){
        home();
    } else {
        open_main_page(note_id);
    }
}

//  To edit an already existing note
function edit_note(note_id){
    alert("Sorry, I cant save your lists, make em again.");
    //  The note_id is a string So
    note_id = Number(note_id);
    console.log("---");
    console.log("The Edit functions is being called");

    let title = "";
    let content = "";
    for(let i=0; i < note_book.length; i++){
        if(note_id === note_book[i].id){
            title = note_book[i].title;
            content = note_book[i].content;
            break;
        }
    }
    console.log("The title of the page to be editied :" + title );
    //  Showes all the options for note editing except cancel
    submit_content.style.display = "inline";
    title_element.style.display = "block";
    content_element.style.display = "block";

    //  Old title and content already loaded
    title_element.value = title;
    content_element.value = content;
    delete_note(note_id);
} 
//  Confirmation Message before deleting 
function confirmation(note_id){
    alert("The whole note will be deleted");
    error_msg.textContent = "the Confirmation function isn't finished";
    delete_note(note_id);
}

//  To delete a selected note 
function delete_note(note_id){

    note_id = Number(note_id);
    console.log("---");
    console.log("The Delete functions is being called");
    
    note_book = note_book.filter(function(note){
        return note.id !== note_id;
    })
    
    save_note(note_book);
    display_note();
    console.log(load_notes());
}   

// Loads the notes
function load_notes(){
    return JSON.parse(localStorage.getItem("notes")) || [];
}

// Saves the notes
function save_note(notes){
    return localStorage.setItem("notes", JSON.stringify(notes));
}

//  Home
function home(note_id){
    console.trace("home() called");
    if(!note_id){
        is_home_page = true;
        display_note();   
    } else {
        open_main_page(note_id);
    }
}

//  To open a selected note 
function open_main_page(note_id){

    //  note_id is a string 
    note_id = Number(note_id);
    let selected_note;
    console.log("---");
    console.log("Opening the page");

    is_home_page = false;    //  In a selected note

    //  Clears the whole display
    pages_container.innerHTML = "";
    
    // Renders the selected note
    for(let i=0; i < note_book.length; i++){
        if(note_id === note_book[i].id) {
           selected_note = note_book[i];
            break;
        }
    }
    
    render_page(selected_note);
    render_list_item(selected_note);
    let selected_section = document.getElementById(String(selected_note.id));
    
    selected_section.classList.remove("page");
    selected_section.classList.add("main-page");
}

//  Uses eventListener to check which element is clicked, 
//  checks the action of the button from element, if it matches the note id is send to the function to perform its task
//  Ex. user clicks the button "delete" : the "page" finds from which note its taken,
//  the "pageid " finds the id of that Page, 
//  the "pageacion" finds what action does the clicked button do.
//  and finally we use if to send that Id to the respected function.
if (pages_container) {
pages_container.addEventListener("click", function(event){ 

    if (!event.target.classList.contains("page-options")) {
        return;
    }
    console.log(event.target);
    //  Assinging the variables
    const page = event.target.closest(".page");
    const page_id = page.dataset.noteId;
    const page_action = event.target.dataset.action;

    console.log("The clicked noteId is : " + page_id);
    console.log("The action of the page is : " + page_action);

    //  Checks the action and sends the Id to the respected function
    if(page_action == "list"){
        list_input(page_id);
    } else if(page_action == "edit"){
        edit_note(page_id);
    } else if(page_action == "delete"){
        confirmation(page_id);  //  This'll ask before deleting the note
    } else if(page_action == "add_list"){
        create_list(page_id);
    } else if(page_action == "cancel"){
        cancel(page_id);
    }
    
});

//  To save the changes of checkboxes

pages_container.addEventListener("change", event => {
    //  checks whether the "change" happened in the list container or not
    if(!event.target.classList.contains("list-element")){
        return;
    }  

    console.log("===");
    const is_checked = event.target.checked;
    //  Selects the list block of which we clicked (The list element)
    const list_element = event.target.closest(".list-block");
    const list_value_string = list_element.querySelector(".list-text").textContent;

    // The ID of that list, which is the same as the section or its own container
    const list_id = list_element.dataset.noteId;
    
    console.log("The clicked list block id is : " + list_id);

    //  Loops through the elements of note_book and then the all the elements of each list array to find the changed list and update it.

    for(let i=0; i < note_book.length; i++){

        if(Number(list_id) === note_book[i].id){

            for(let j=0; j < note_book[i].list.length; j++){

                console.log(list_value_string);
                if(note_book[i].list[j].list_string == list_value_string){

                    note_book[i].list[j].checked = is_checked;
                    console.log(note_book[i].list[j]);
                    save_note(note_book);
                    break;
                }          
            }
            break;
        }
        
    }
})

//  To delete a the selected list

pages_container.addEventListener("click", event =>{
    if(!event.target.classList.contains("list-element")){
        return;
    }
    console.log("===");
    console.log("The list to be delted is : " + event.target);
    const list_element = event.target.closest(".list-block");
    const list_value_string = list_element.querySelector(".list-text").textContent;
    const list_id = list_element.dataset.noteId;
    const list_action = event.target.dataset.action;

    if(list_action == "delete-list"){
        for(let i=0; i < note_book.length; i++){
            if(Number(list_id) === note_book[i].id){
                note_book[i].list = note_book[i].list.filter(function(list_item) {
                    console.log(list_item.list_string)
                    return list_item.list_string != list_value_string;
                })
                save_note(note_book);
                home(note_book[i].id);
                break;
            }
        }
    }
})
}

//  Adds the clicked title a class for Css
function main_title(title){
    document.querySelectorAll(".nav-options").forEach(title_button =>{
        title_button.classList.remove("main-title");
    })
    title.classList.add("main-title");
}

//  To find the clicked title
if (navigation_element) {
navigation_element.addEventListener("click", function(event){ 

    if (!event.target.classList.contains("page-button")) {
        return;
    }
    console.log(event.target);
    //  Assinging the variables
    const nav_area = event.target.closest(".page-button");
    const button_id = nav_area.dataset.noteId;
    const button_action = event.target.dataset.action;

    console.log("The clicked title's id  is : " + button_id);
    console.log("The action of the button is : " + button_action);

    //  Checks the action and sends the Id to the respected function
    if(button_action == "main-page"){
        main_title(event.target.closest(".title-button"));
        open_main_page(button_id);
    } else if(button_action == "add-page"){

        main_title(event.target.closest(".nav-options"));
        add_note();
    } else if(button_action == "to-settings"){
        console.log("---");
        console.log("You are going to settings now");
    } else if(button_action == "go-home"){
        main_title(event.target.closest(".nav-options"));
        home();
    }
});
}
