// The button to add a page and Take the user input
const add_page = document.getElementById("plus-page");
const submit_content = document.getElementById("submit");

//  Other Useful buttons
localStorage.clear();

//  The container of all pages
const pages_container = document.getElementById("pages-container");

//  User input, both title and its content
const title_element = document.getElementById("title-input"); 
const content_element = document.getElementById("user-input"); 

//  Main note block, stores all of the notes in local storage.
let note_book = load_notes();

// Adds a note
function add_note(){
    //  Makes sure to clear the inputs
    title_element.value = "";
    content_element.value = "";

    // Takes the value from the title input and content textarea 
    function submit_note(title, content){
        // The contents of the new page and
        //  assinging the title and the content at last 
        title = title_element.value;
        content = content_element.value;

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
        display_note();
        console.log(load_notes());
    }

submit_content.onclick = submit_note;

}

//Making the button button
add_page.onclick = add_note;


// Displays the data from the notes to the site
function display_note(){
    //  Will apply the method to all the elements of the array 
    note_book.forEach(note => {
    const new_section = document.createElement("section");
        // Displaying the data with their respective tags
    new_section.innerHTML = `
        <h2 id="${note.id}">${note.title}</h2> 
        <p id="${note.id}">${note.content}</p>
    `;
    
    new_section.classList.add("pages");
    pages_container.appendChild(new_section);     

    });
    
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


