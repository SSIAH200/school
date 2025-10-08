const distributeCoursesToStudents = async () => {
    const selectedCourses = document.querySelectorAll('.course-checkbox:checked');
    const selectedLevel = document.getElementById('levelSelect').value;
    const selectedDepartment = document.getElementById('departmentSelect').value;

    const courseIds = Array.from(selectedCourses).map(cb => cb.value);

    try {
        const response = await fetch('/api/admin/distribute-courses', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                courseIds,
                level: selectedLevel,
                department: selectedDepartment
            })
        });

        if (response.ok) {
            alert('Courses distributed successfully!');
            window.location.reload();
        } else {
            alert('Failed to distribute courses');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while distributing courses');
    }
};
