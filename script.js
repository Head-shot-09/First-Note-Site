// The button to add a page 
const add_page = document.getElementById("plus-page");


let note_book = [
    {
        "page_id" : Date.now(),
        "title" : "Example",
        "content" : "This is an example.. ale? "
    }
]


// Adds a note
function add_note(){
    // The contents of the new page
    let title = "Button"; 
    let content = "Button button";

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

}

// Loads the notes
function load_notes(){
    return JSON.parse(localStorage.getItem("notes" || []));
}

// Saves the notes
function save_note(notes){
    return localStorage.setItem("notes", JSON.stringify(notes));
}
