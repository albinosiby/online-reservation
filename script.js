document.addEventListener('DOMContentLoaded', () => {
    const reservationForm = document.getElementById('reservationForm');
    const reservationsTableBody = document.getElementById('reservationsTableBody');
    const statusMessage = document.getElementById('statusMessage');

    const OPENING_HOUR = 17; // 5:00 PM
    const CLOSING_HOUR = 22; // 10:00 PM

    let reservations = JSON.parse(localStorage.getItem('reservations')) || [];

    const displayStatusMessage = (message, type) => {
        statusMessage.textContent = message;
        // This now works correctly with the updated CSS
        statusMessage.className = `status-${type}`; 
        setTimeout(() => {
            statusMessage.className = '';
            statusMessage.textContent = '';
        }, 5000);
    };

    const renderReservations = () => {
        reservationsTableBody.innerHTML = ''; 
        if (reservations.length === 0) {
            reservationsTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No reservations yet.</td></tr>`;
            return;
        }
        reservations.forEach((res, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${res.name}</td>
                <td>${res.email}<br>${res.phone}</td>
                <td>${res.date}<br>${res.time}</td>
                <td>${res.guests}</td>
                <td>${res.seating}</td>
                <td><button class="delete-btn" data-index="${index}">Cancel</button></td>
            `;
            reservationsTableBody.appendChild(row);
        });
    };

    reservationForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const newReservation = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            date: document.getElementById('date').value,
            time: document.getElementById('time').value,
            guests: document.getElementById('guests').value,
            seating: document.getElementById('seating').value,
            requests: document.getElementById('requests').value,
        };

        // --- IMPROVED VALIDATION LOGIC ---
        const reservationDateTime = new Date(`${newReservation.date}T${newReservation.time}`);
        
        // 1. Check for an invalid date (e.g., if time is missing)
        if (isNaN(reservationDateTime.getTime())) {
            displayStatusMessage('Error: Please provide a valid date and time.', 'error');
            return;
        }

        // 2. Check if the date/time is in the past
        if (reservationDateTime < new Date()) {
            displayStatusMessage('Error: Cannot book a reservation in the past.', 'error');
            return;
        }
        
        // 3. Check if the time is within operating hours
        const reservationHour = reservationDateTime.getHours();
        if (reservationHour < OPENING_HOUR || reservationHour >= CLOSING_HOUR) {
            displayStatusMessage(`Error: Bookings only available from 5:00 PM to 10:00 PM.`, 'error');
            return;
        }

        reservations.push(newReservation);
        localStorage.setItem('reservations', JSON.stringify(reservations));
        
        renderReservations();
        reservationForm.reset();
        displayStatusMessage('Success! Your table has been booked.', 'success');
    });

    reservationsTableBody.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const index = e.target.getAttribute('data-index');
            reservations.splice(index, 1);
            localStorage.setItem('reservations', JSON.stringify(reservations));
            renderReservations();
            displayStatusMessage('Reservation cancelled.', 'success');
        }
    });

    renderReservations();
});