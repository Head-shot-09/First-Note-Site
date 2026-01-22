// The button to add a page 
const add_page = document.getElementById("plus-page");

//  The container of all pages
const pages_container = document.getElementById("pages-container");

let note_book = load_notes();

// Adds a note
function add_note(){
    
    // The contents of the new page
    let title = "Example"; 
    let content = "This is an example.";

    // Creates a new page
    let new_page = {
        "page_id" : Date.now(),
        "title" : title,
        "content" : content,
    }

    //Adds the new page to the array "note_book"
    note_book.push(new_page);


    //Saves the new page into the local storage
    save_note(note_book);
    console.log(load_notes());
}

//Making the button button
add_page.onclick = add_note;


// Displays the data from the notes to the site
function display_note(){
    note_book.forEach(note => {
    const new_section = document.createElement("section");

    new_section.innerHTML = `
        <h2 id="${note.id}">${note.title}</h2> 
        <p id="${note.id}">${note.content}</p>
    `;
    
    pages_container.appendChild(new_section);     

    });
    
}   

// Loads the notes
function load_notes(){
    return JSON.parse(localStorage.getItem("notes")) || [];
}

// Saves the notes
function save_note(notes){
    return localStorage.setItem("notes", JSON.stringify(notes));
}


w