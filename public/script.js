// ======================================
// STUDENT MANAGEMENT SYSTEM
// ======================================

// ---------------- API ----------------
const API = "http://localhost:3000";

// ---------------- DOM ----------------
const form = document.getElementById("studentForm");

const nameInput = document.getElementById("name");
const ageInput = document.getElementById("age");
const courseInput = document.getElementById("course");
const emailInput = document.getElementById("email");

const searchInput = document.getElementById("search");

const studentList = document.getElementById("studentList");

const submitBtn = document.getElementById("submitBtn");

const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");

const statTotal = document.getElementById("statTotal");
const statCourses = document.getElementById("statCourses");
const statRecent = document.getElementById("statRecent");
const statAvgAge = document.getElementById("statAvgAge");

const toastContainer = document.getElementById("toastContainer");

const formAvatar = document.getElementById("formAvatarPreview");

// ---------------- GLOBAL ----------------
let students = [];
let editId = null;
let activeCourse = "";

// ======================================
// TOAST
// ======================================

function toast(message, type = "success") {

    const toast = document.createElement("div");

    toast.className = `toast ${type}`;

    toast.innerHTML = `
        <i class="fa-solid ${
            type === "success"
                ? "fa-circle-check"
                : "fa-circle-exclamation"
        }"></i>

        <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ======================================
// LOADING
// ======================================

function showLoading() {

    loadingState.style.display = "flex";

    emptyState.hidden = true;

    studentList.hidden = true;
}

function showList() {

    loadingState.hidden = true;
    
    emptyState.hidden = true;
    emptyState.style.display = "none";
    studentList.style.display = "grid";
}

function showEmpty() {

    emptyState.hidden = false;
    emptyState.style.display = "flex";
    loadingState.style.display = "none";
    studentList.style.display = "none";
}

// ======================================
// BUTTON LOADING
// ======================================

function setSubmitLoading(status){

    submitBtn.disabled = status;

    if(status){

        submitBtn.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Saving...
        `;

    }else{

        if(editId){

            submitBtn.innerHTML = `
            <i class="fa-solid fa-pen"></i>
            Update Student
            `;

        }else{

            submitBtn.innerHTML = `
            <i class="fa-solid fa-plus"></i>
            Add Student
            `;

        }

    }

}

// ======================================
// RESET FORM
// ======================================

function resetForm(){

    form.reset();

    editId = null;

    formAvatar.innerHTML =
    `<i class="fa-solid fa-user"></i>`;

    formAvatar.classList.remove("filled");

    setSubmitLoading(false);

}

// ======================================
// VALIDATION
// ======================================

function validateForm(){

    if(
        !nameInput.value.trim() ||
        !ageInput.value.trim() ||
        !courseInput.value.trim() ||
        !emailInput.value.trim()
    ){

        toast("Please fill all fields","error");

        return false;

    }

    const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!emailRegex.test(emailInput.value)){

        toast("Invalid Email","error");

        return false;

    }

    return true;

}


// ======================================
// GET ALL STUDENTS
// ======================================

async function getStudents() {

    try {

        showLoading();

        const response = await fetch(`${API}/allstudent`);

        students = await response.json();
        console.log("STUDENTS:", students);
        renderStudents(students);

    } catch (error) {

        console.log(error);

        toast("Unable to load students","error");

        showEmpty();

    }

}

// ======================================
// RENDER STUDENTS
// ======================================

function renderStudents(data){

    

    if(data.length === 0){

        showEmpty();

        return;

    }

    emptyState.hidden = true;
    emptyState.style.display = "none";
    loadingState.style.display = "none";
    studentList.style.display = "grid";

    showList();
    
    studentList.innerHTML = "";
    data.forEach(student=>{

        studentList.innerHTML += `

<div class="student-card">

<div class="student-card-top">

<div class="student-avatar">

${student.name || "U".charAt(0).toUpperCase()}

</div>

<div>

<h3 class="student-name">

${student.name}

</h3>

<span class="student-course-tag">

${student.course}

</span>

</div>

</div>

<div class="student-card-body">

<div class="student-meta">

<i class="fa-solid fa-user"></i>

${student.age} Years

</div>

<div class="student-meta">

<i class="fa-solid fa-envelope"></i>

${student.email}

</div>

</div>

<div class="student-card-actions">

<button
class="action-btn edit-btn"
onclick="editStudent('${student._id}')">

<i class="fa-solid fa-pen"></i>

Edit

</button>

<button
class="action-btn delete-btn"
onclick="deleteStudent('${student._id}')">

<i class="fa-solid fa-trash"></i>

Delete

</button>

</div>

</div>

`;

    });

    updateStats(data);

}

// ======================================
// UPDATE DASHBOARD STATS
// ======================================

function updateStats(data){

    statTotal.textContent = data.length;

    const courses =
    [...new Set(data.map(s=>s.course))];

    statCourses.textContent = courses.length;

    statRecent.textContent =
    data.length;

    if(data.length){

        const avg =
        data.reduce(
            (sum,s)=>sum+Number(s.age),0
        ) / data.length;

        statAvgAge.textContent =
        avg.toFixed(1);

    }else{

        statAvgAge.textContent = 0;

    }

}

// ======================================
// ADD / UPDATE STUDENT
// ======================================

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    if (!validateForm()) return;

    setSubmitLoading(true);

    const studentData = {
        name: nameInput.value.trim(),
        age: ageInput.value.trim(),
        course: courseInput.value.trim(),
        email: emailInput.value.trim()
    };

    try {

        let response;

        if (editId) {

            response = await fetch(`${API}/student/${editId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });

        } else {

            response = await fetch(`${API}/student`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });

        }

        const result = await response.json();

        if (!response.ok) {
            toast(result.message || "Something went wrong", "error");
            setSubmitLoading(false);
            return;
        }

        toast(
            editId
                ? "Student Updated Successfully"
                : "Student Added Successfully",
            "success"
        );

        resetForm();

        await getStudents();

    } catch (error) {

        console.error(error);

        toast("Server Error", "error");

    }

    setSubmitLoading(false);

});


// ======================================
// EDIT STUDENT
// ======================================

async function editStudent(id) {

    try {

        const response = await fetch(`${API}/student/${id}`);

        const student = await response.json();

        editId = id;

        nameInput.value = student.name;
        ageInput.value = student.age;
        courseInput.value = student.course;
        emailInput.value = student.email;

        formAvatar.innerHTML =
            student.name.charAt(0).toUpperCase();

        formAvatar.classList.add("filled");

        setSubmitLoading(false);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {

        console.error(error);

        toast("Unable to load student", "error");

    }

}

// ======================================
// DELETE STUDENT
// ======================================

async function deleteStudent(id) {

    const ok = confirm("Are you sure you want to delete this student?");

    if (!ok) return;

    try {

        const response = await fetch(`${API}/student/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            toast("Delete Failed", "error");
            return;
        }

        toast("Student Deleted Successfully");

        getStudents();

    } catch (error) {

        console.error(error);

        toast("Server Error", "error");

    }

}

// ======================================
// SEARCH
// ======================================

searchInput.addEventListener("input", () => {

    const keyword = searchInput.value.toLowerCase();

    const filtered = students.filter(student =>

        student.name.toLowerCase().includes(keyword) ||

        student.course.toLowerCase().includes(keyword) ||

        student.email.toLowerCase().includes(keyword)

    );

    renderStudents(filtered);

});

// ======================================
// START APPLICATION
// ======================================

getStudents();