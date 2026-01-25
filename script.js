// The button to add a page and Take the user input
const add_page = document.getElementById("plus-page");
const submit_content = document.getElementById("submit");
const cancel_content = document.getElementById("cancel");

//  Other Useful buttons

//  To display error message
const error_msg = document.getElementById("error-label");

//  The container of all pages
const pages_container = document.getElementById("pages-container");

//  User input, both title , its content and more navigation
const title_element = document.getElementById("title-input"); 
const content_element = document.getElementById("user-input"); 
const navigation_element = document.getElementById("home-nav");

//  Hides the options until the add page button is pressed 
title_element.style.display = "none";
content_element.style.display = "none";
submit_content.style.display = "none";
cancel_content.style.display = "none";

//  Main note block, stores all of the notes in local storage.
let note_book = load_notes();
console.log(load_notes());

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
}
//Making the button button
add_page.onclick = add_note;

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
        "page_id" : Date.now(),
        "title" : title,
        "content" : content,
    }
        //Adds the new page to the array "note_book"
    note_book.push(new_page);

    error_msg.textContent = "";
    
        //Saves the new page into the local storage
    save_note(note_book);
        //  Displays the page using html elements 
    render_page();
    render_button();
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

//  Button buttoning
cancel_content.onclick = cancel_note;
submit_content.onclick = submit_note;

// Displays the data from the notes to the site
function render_button(){
    
    //  Will apply the method to all the elements of the array 
    note_book.forEach(note => {
    
        // const new_section = document.createElement("section");
        //     // Displaying the data with their respective tags
        // new_section.innerHTML = `
        //     <h2 id="${note.id}">${note.title}</h2> 
        //     <p id="${note.id}">${note.content}</p>
        // `;

        // new_section.classList.add("pages");
        // // pages_container.appendChild(new_section); 

            //  Making a new button in order to select the note edit it 
        const new_li = document.createElement("li");

        new_li.innerHTML = `
            <button id="${note.id}">${note.title}</button>
        `;    

        new_li.classList.add("nav-options");
        navigation_element.appendChild(new_li);
    });
    
}

function render_page(){
    note_book = load_notes();
    const new_section = document.createElement("section");
            // Displaying the data with their respective tags
    new_section.innerHTML = `
        <h2 id="${note_book[note_book.length - 1].id}">${note_book[note_book.length - 1].title}</h2> 
        <p id="${note_book[note_book.length - 1].id}">${note_book[note_book.length - 1].content}</p>
    `;

    new_section.classList.add("pages");
    pages_container.appendChild(new_section); 
}


//  Makes sure that the notes which are made are visible even after refesh
function display_note(){
    if(note_book.length > 0){
        render_note();
    } else {
        return;
    }
}
//  To edit an already existing note
function edit_note(){

}

//  To delete a selected note 
function delete_note(){

}

// Loads the notes
function load_notes(){
    return JSON.parse(localStorage.getItem("notes")) || [];
}

// Saves the notes
function save_note(notes){
    return localStorage.setItem("notes", JSON.stringify(notes));
}


