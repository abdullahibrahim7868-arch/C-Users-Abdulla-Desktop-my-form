document.addEventListener('DOMContentLoaded', () => {
    // Local storage key
    const STORAGE_KEY = 'studentData';
    let students = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    let currentEnrollment = null;

    // Elements
    const formFields = {
        name: document.getElementById('name'),
        class: document.getElementById('class'),
        age: document.getElementById('age'),
        enrollment: document.getElementById('enrollment'),
        dob: document.getElementById('dob'),
        fees: document.getElementById('fees'),
        feesPaid: document.getElementById('fees-paid'),
        tutionFees: document.getElementById('tution-fees'),
        tutionFeesPaid: document.getElementById('tution-fees-paid'),
        pan: document.getElementById('pan'),
        photoInput: document.getElementById('photo-input'),
        photoPreview: document.getElementById('photo-preview')
    };

    // Set current date
    const today = new Date();
    document.getElementById('date').textContent = today.toLocaleDateString();

    const clearForm = () => {
        for (const key in formFields) {
            if (formFields[key].type === 'checkbox') {
                formFields[key].checked = false;
            } else if (key === 'photoPreview') {
                formFields[key].src = '';
            } else if (formFields[key].tagName === 'INPUT' || formFields[key].tagName === 'SELECT') {
                formFields[key].value = '';
            }
        }
        formFields.enrollment.disabled = false;
        currentEnrollment = null;
    };

    const loadStudent = (data) => {
        if (!data) return clearForm();
        formFields.name.value = data.name || '';
        formFields.class.value = data.class || '';
        formFields.age.value = data.age || '';
        formFields.enrollment.value = data.enrollment || '';
        formFields.dob.value = data.dob || '';
        formFields.fees.value = data.fees || '';
        formFields.feesPaid.checked = data.feesPaid || false;
        formFields.tutionFees.value = data.tutionFees || '';
        formFields.tutionFeesPaid.checked = data.tutionFeesPaid || false;
        formFields.pan.value = data.pan || '';
        formFields.photoPreview.src = data.photo || '';
        formFields.enrollment.disabled = true; // Disable enrollment field for editing
        currentEnrollment = data.enrollment;
    };

    // Photo input handler
    formFields.photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                formFields.photoPreview.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    // Save button logic
    document.getElementById('save-btn').addEventListener('click', () => {
        const enrollmentNo = formFields.enrollment.value;
        if (!enrollmentNo) {
            alert('Please enter an Enrollment No. to save.');
            return;
        }

        const studentData = {
            name: formFields.name.value,
            class: formFields.class.value,
            age: formFields.age.value,
            enrollment: enrollmentNo,
            dob: formFields.dob.value,
            fees: formFields.fees.value,
            feesPaid: formFields.feesPaid.checked,
            tutionFees: formFields.tutionFees.value,
            tutionFeesPaid: formFields.tutionFeesPaid.checked,
            pan: formFields.pan.value,
            photo: formFields.photoPreview.src
        };

        students[enrollmentNo] = studentData;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
        alert(`Student with Enrollment No. ${enrollmentNo} saved successfully!`);
        currentEnrollment = enrollmentNo;
    });

    // Search button logic
    document.getElementById('search-btn').addEventListener('click', () => {
        const enrollmentNo = formFields.enrollment.value;
        if (!enrollmentNo) {
            alert('Please enter an Enrollment No. to search.');
            return;
        }
        
        const student = students[enrollmentNo];
        if (student) {
            loadStudent(student);
            alert("Student found!");
        } else {
            alert("No such student found!");
            clearForm();
        }
    });
    
    // Add new Record button
    document.getElementById('add-record-btn').addEventListener('click', clearForm);

    // Delete button logic
    document.getElementById('delete-btn').addEventListener('click', () => {
        const enrollmentNo = formFields.enrollment.value;
        if (!enrollmentNo || !students[enrollmentNo]) {
            alert('No student found to delete.');
            return;
        }

        delete students[enrollmentNo];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
        alert("Student successfully deleted!");
        clearForm();
    });

    // Navigation buttons
    const enrollmentKeys = Object.keys(students).sort();
    let currentIndex = enrollmentKeys.indexOf(currentEnrollment);

    document.getElementById('first-btn').addEventListener('click', () => {
        if (enrollmentKeys.length > 0) loadStudent(students[enrollmentKeys[0]]);
    });
    document.getElementById('prev-btn').addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            loadStudent(students[enrollmentKeys[currentIndex]]);
        }
    });
    document.getElementById('next-btn').addEventListener('click', () => {
        if (currentIndex < enrollmentKeys.length - 1) {
            currentIndex++;
            loadStudent(students[enrollmentKeys[currentIndex]]);
        }
    });
    document.getElementById('last-btn').addEventListener('click', () => {
        if (enrollmentKeys.length > 0) loadStudent(students[enrollmentKeys[enrollmentKeys.length - 1]]);
    });
    
    // Quit button
    document.getElementById('quit-btn').addEventListener('click', () => window.close());
    
    // Initial load
    if (enrollmentKeys.length > 0) {
        loadStudent(students[enrollmentKeys[0]]);
    }
// --- Student list popup code ---
const popup = document.getElementById('student-list-popup');
const popupTitle = document.getElementById('popup-title');
const popupCloseBtn = document.getElementById('popup-close-btn');
const popupSaveBtn = document.getElementById('popup-save-btn');
const studentTableBody = document.querySelector('#student-table tbody');

// helper to build rows
function buildRows(list) {
  studentTableBody.innerHTML = '';
  for (const st of list) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${st.enrollment}</td>
      <td>${st.name}</td>
      <td>${st.class}</td>
      <td>${st.fees}</td>
      <td>${st.feesPaid ? '✔️' : ''}</td>
      <td>${st.tutionFees}</td>
      <td>${st.tutionFeesPaid ? '✔️' : ''}</td>
      <td>${st.pan}</td>
    `;
    studentTableBody.appendChild(row);
  }
  popup.style.display = 'flex';
}

// All student list button
document.getElementById('all-list-btn').addEventListener('click', () => {
  students = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  const allKeys = Object.keys(students);
  const max = Math.min(allKeys.length, 10);
  const list = [];
  for (let i=0; i<max; i++) {
    list.push(students[allKeys[i]]);
  }
  popupTitle.textContent = 'All Students List';
  buildRows(list);
});

// Unpaid student fee list button
document.getElementById('unpaid-list-btn').addEventListener('click', () => {
  students = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  const list = Object.values(students).filter(s => !s.feesPaid || !s.tutionFeesPaid);
  popupTitle.textContent = 'Unpaid Students Fee List';
  buildRows(list);
});

// Student list class wise button
document.getElementById('class-wise-btn').addEventListener('click', () => {
  students = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  // sort by class field
  const list = Object.values(students).sort((a,b) => (a.class || '').localeCompare(b.class || ''));
  popupTitle.textContent = 'Student List (Class Wise)';
  buildRows(list);
});

// Close and Save buttons
popupCloseBtn.addEventListener('click', () => {
  popup.style.display = 'none';
});
popupSaveBtn.addEventListener('click', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  alert('All student data saved again!');
});
// --- End popup code ---
const popupQuitBtn = document.getElementById('popup-quit-btn');

popupQuitBtn.addEventListener('click', () => {
  // Try to close the current tab (only works if page was opened by JS)
  window.open('', '_self'); // needed to change window context
  window.close();

  // OR redirect to another page instead:
  // window.location.href = 'index.html'; // or your homepage
});
