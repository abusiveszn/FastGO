/**
 * Dashboard JavaScript
 * Handles authenticating the session, tab switching, and mock data rendering
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Session Check
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser) {
    window.location.href = 'login.html';
    return;
  }

  // Populate user info in UI
  const userNameElements = document.querySelectorAll('.user-name-display');
  userNameElements.forEach(el => el.textContent = currentUser.name);

  // 2. Tab Switching Logic
  const navLinks = document.querySelectorAll('.dashboard-nav a');
  const views = document.querySelectorAll('.dashboard-view');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Allow logout to work naturally
      if (link.hasAttribute('onclick')) return;
      if (link.getAttribute('href') === '#' || link.getAttribute('data-view')) {
        e.preventDefault();

        // Remove active class
        navLinks.forEach(l => l.classList.remove('active'));
        views.forEach(v => v.classList.remove('active-view'));

        // Add active class
        link.classList.add('active');
        const targetView = link.getAttribute('data-view');
        document.getElementById(targetView).classList.add('active-view');

        // Refresh data based on view
        refreshDashboardData();
      }
    });
  });

  // 3. Mock Data Rendering functions
  const renderAdminDeliveries = () => {
    const statsEl = document.getElementById('admin-stats');
    const deliveriesEl = document.getElementById('admin-deliveries-list');
    const usersEl = document.getElementById('admin-users-list');

    const allDeliveries = JSON.parse(localStorage.getItem('deliveries')) || [];
    const allUsers = JSON.parse(localStorage.getItem('users')) || [];

    if (statsEl) {
      const totalRevenue = allDeliveries.filter(d => d.status === 'completed').reduce((sum, d) => sum + d.price, 0);
      const activeCount = allDeliveries.filter(d => d.status !== 'completed' && d.status !== 'pending').length;
      const pendingCount = allDeliveries.filter(d => d.status === 'pending').length;

      document.getElementById('stat-revenue').textContent = '$' + totalRevenue.toFixed(2);
      document.getElementById('stat-active').textContent = activeCount;
      document.getElementById('stat-pending').textContent = pendingCount;
      document.getElementById('stat-users').textContent = allUsers.length;
    }

    if (deliveriesEl) {
      deliveriesEl.innerHTML = allDeliveries.map(d => `
                <tr style="border-bottom: 1px solid var(--glass-border);">
                    <td style="padding: 1rem;">#${d.id}</td>
                    <td style="padding: 1rem;"><span class="badge ${d.status === 'completed' ? 'badge-success' : d.status === 'pending' ? 'badge-warning' : 'badge-primary'}">${d.status.replace('_', ' ').toUpperCase()}</span></td>
                    <td style="padding: 1rem;">${d.pickup} <i class="fa-solid fa-arrow-right text-muted" style="margin: 0 0.5rem;"></i> ${d.dropoff}</td>
                    <td style="padding: 1rem; font-weight: 600;">₦${d.price.toFixed(2)}</td>
                </tr>
            `).join('');
    }

    if (usersEl) {
      usersEl.innerHTML = allUsers.map(u => `
                <div class="glass-card flex justify-between items-center" style="padding: 1rem; margin-bottom: 0.5rem;">
                    <div class="flex items-center gap-md">
                        <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--bg-tertiary); display: flex; align-items: center; justify-content: center;"><i class="fa-solid fa-user"></i></div>
                        <div>
                            <p style="font-weight: 600; font-size: 0.875rem;">${u.name}</p>
                            <p style="font-size: 0.75rem; color: var(--text-secondary);">${u.email}</p>
                        </div>
                    </div>
                    <span class="badge ${u.role === 'admin' ? 'badge-danger' : u.role === 'rider' ? 'badge-success' : 'badge-info'}">${u.role.toUpperCase()}</span>
                </div>
            `).join('');
    }
  };

  const renderRiderDeliveries = () => {
    const listEl = document.getElementById('available-orders-list');
    const activeEl = document.getElementById('active-delivery-view');

    const allDeliveries = JSON.parse(localStorage.getItem('deliveries')) || [];
    const myActive = allDeliveries.find(d => d.riderId === currentUser.id && d.status !== 'completed');

    if (activeEl) {
      if (myActive) {
        activeEl.innerHTML = `
          <div class="glass-card" style="border-left: 4px solid var(--brand-primary);">
            <div class="flex justify-between items-center" style="margin-bottom: 1.5rem;">
              <h3 style="font-size: 1.5rem;">Active Order #${myActive.id}</h3>
              <span class="badge" style="background: rgba(249,115,22,0.2); color: var(--brand-primary);">${myActive.status.replace('_', ' ').toUpperCase()}</span>
            </div>
            <div class="grid md:grid-cols-2 gap-md" style="margin-bottom: 2rem;">
              <div style="background: var(--bg-tertiary); padding: 1rem; border-radius: var(--radius-md);">
                <p style="color: var(--text-secondary); font-size: 0.875rem;">Pickup Location</p>
                <p style="font-weight: 600;"><i class="fa-solid fa-location-dot text-muted"></i> ${myActive.pickup}</p>
              </div>
              <div style="background: var(--bg-tertiary); padding: 1rem; border-radius: var(--radius-md);">
                <p style="color: var(--text-secondary); font-size: 0.875rem;">Dropoff Location</p>
                <p style="font-weight: 600;"><i class="fa-solid fa-flag-checkered" style="color: var(--success);"></i> ${myActive.dropoff}</p>
              </div>
            </div>
            <div class="flex gap-md">
              <button class="btn btn-primary" style="flex: 1;" onclick="updateOrderStatus('${myActive.id}', 'picked_up')"><i class="fa-solid fa-box"></i> Picked Up</button>
              <button class="btn btn-secondary" style="flex: 1; border-color: var(--success); color: var(--success);" onclick="updateOrderStatus('${myActive.id}', 'completed')"><i class="fa-solid fa-check"></i> Delivered</button>
            </div>
          </div>
        `;
      } else {
        activeEl.innerHTML = `<div class="glass-card" style="text-align: center; color: var(--text-secondary); padding: 3rem;"><i class="fa-solid fa-motorcycle" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i><p>No active delivery. Check Available Orders.</p></div>`;
      }
    }

    if (listEl) {
      const available = allDeliveries.filter(d => d.status === 'pending' && !d.riderId);
      if (available.length === 0) {
        listEl.innerHTML = `<div class="glass-card" style="text-align: center; color: var(--text-secondary); padding: 3rem;"><p>No available orders at the moment. Try refreshing.</p></div>`;
        return;
      }
      listEl.innerHTML = available.map(d => `
        <div class="glass-card" style="margin-bottom: 1rem; border-left: 4px solid var(--success);">
          <div class="flex justify-between items-center" style="margin-bottom: 1rem;">
            <h4 style="font-size: 1.125rem;">Order #${d.id}</h4>
            <span style="font-weight: 700; color: var(--success); font-size: 1.25rem;">₦${(d.price * 0.8).toFixed(2)} <span style="font-size: 0.75rem; font-weight: 400; color: var(--text-secondary);">Earn</span></span>
          </div>
          <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;"><i class="fa-solid fa-box"></i> Package: ${d.item}</p>
          <div class="grid md:grid-cols-2 gap-sm" style="font-size: 0.875rem; margin-bottom: 1.5rem;">
            <div style="background: var(--bg-tertiary); padding: 0.75rem; border-radius: var(--radius-sm);"><p style="color: var(--text-muted); margin-bottom: 0.25rem;">From:</p><p style="font-weight: 500;">${d.pickup}</p></div>
            <div style="background: var(--bg-tertiary); padding: 0.75rem; border-radius: var(--radius-sm);"><p style="color: var(--text-muted); margin-bottom: 0.25rem;">To:</p><p style="font-weight: 500;">${d.dropoff}</p></div>
          </div>
          <button class="btn btn-secondary" style="width: 100%; border-color: var(--success); color: var(--success);" onclick="acceptOrder('${d.id}')"><i class="fa-solid fa-check"></i> Accept Delivery</button>
        </div>
      `).join('');
    }

    // --- Earnings & History View ---
    const earningsEl = document.getElementById('rider-history-earnings');
    const tripsEl = document.getElementById('rider-history-count');
    const historyListEl = document.getElementById('rider-history-list');

    const myCompleted = allDeliveries.filter(d => d.riderId === currentUser.id && d.status === 'completed');

    // Recalculate lifetime earnings independently from user object tally for safety
    const lifetimeEarned = myCompleted.reduce((sum, d) => sum + (d.price * 0.8), 0);

    // Update overview stats dynamically if they exist on the page
    const riderEarnEl = document.getElementById('rider-earnings');
    const riderTripsEl = document.getElementById('rider-trips');
    if (riderEarnEl) riderEarnEl.textContent = '₦' + lifetimeEarned.toFixed(2);
    if (riderTripsEl) riderTripsEl.textContent = myCompleted.length;

    // Update Earnings & History Tab stats
    if (earningsEl) earningsEl.textContent = '₦' + lifetimeEarned.toFixed(2);
    if (tripsEl) tripsEl.textContent = myCompleted.length + ' Trips';

    if (historyListEl) {
      if (myCompleted.length === 0) {
        historyListEl.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-muted);">No completed deliveries yet.</td></tr>`;
      } else {
        // Sort by newest first
        myCompleted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        historyListEl.innerHTML = myCompleted.map(d => `
              <tr style="border-bottom: 1px solid var(--glass-border);">
                  <td style="padding: 1rem; font-weight: 500;">#${d.id}</td>
                  <td style="padding: 1rem; color: var(--text-secondary);">${new Date(d.createdAt).toLocaleDateString()}</td>
                  <td style="padding: 1rem;">
                      <div style="font-size: 0.875rem;"><span style="color: var(--text-muted);">From:</span> ${d.pickup}</div>
                      <div style="font-size: 0.875rem;"><span style="color: var(--text-muted);">To:</span> ${d.dropoff}</div>
                  </td>
                  <td style="padding: 1rem; font-weight: 600; color: var(--success);">₦${(d.price * 0.8).toFixed(2)}</td>
              </tr>
          `).join('');
      }
    }
  };

  window.updateOrderStatus = (orderId, newStatus) => {
    const allDeliveries = JSON.parse(localStorage.getItem('deliveries')) || [];
    const index = allDeliveries.findIndex(d => d.id === orderId);
    if (index > -1) {
      allDeliveries[index].status = newStatus;
      if (newStatus === 'completed') {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const uIdx = users.findIndex(u => u.id === currentUser.id);
        if (uIdx > -1) {
          users[uIdx].earnings = (users[uIdx].earnings || 0) + allDeliveries[index].price * 0.8;
          users[uIdx].deliveriesCompleted = (users[uIdx].deliveriesCompleted || 0) + 1;
          localStorage.setItem('users', JSON.stringify(users));
          Object.assign(currentUser, users[uIdx]);
          localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
      }
      localStorage.setItem('deliveries', JSON.stringify(allDeliveries));
      alert('Status updated to ' + newStatus.replace('_', ' ').toUpperCase());
      window.location.reload();
    }
  };

  window.acceptOrder = (orderId) => {
    const allDeliveries = JSON.parse(localStorage.getItem('deliveries')) || [];
    const myActive = allDeliveries.find(d => d.riderId === currentUser.id && d.status !== 'completed');
    if (myActive) {
      alert("You already have an active delivery! Complete it before accepting another.");
      return;
    }
    const index = allDeliveries.findIndex(d => d.id === orderId);
    if (index > -1 && allDeliveries[index].status === 'pending') {
      allDeliveries[index].riderId = currentUser.id;
      allDeliveries[index].status = 'in_transit';
      localStorage.setItem('deliveries', JSON.stringify(allDeliveries));
      alert('Delivery Accepted! Please head to the pickup location.');
      window.location.reload();
    }
  };

  const renderCustomerDeliveries = () => {
    const listEl = document.getElementById('active-deliveries-list');
    if (!listEl) return;

    const allDeliveries = JSON.parse(localStorage.getItem('deliveries')) || [];
    // Filter for current user and active status
    const myActive = allDeliveries.filter(d => d.customerId === currentUser.id && d.status !== 'completed');

    if (myActive.length === 0) {
      listEl.innerHTML = `<p style="color: var(--text-secondary); padding: 2rem; text-align: center; border: 1px dashed var(--glass-border); border-radius: var(--radius-md);">No active deliveries at the moment.</p>`;
      return;
    }

    listEl.innerHTML = myActive.map(delivery => `
      <div class="glass-card" style="padding: 1.5rem; margin-bottom: 1rem; border-left: 4px solid var(--brand-primary);">
        <div class="flex justify-between items-center" style="margin-bottom: 1rem;">
          <h4 style="font-size: 1.125rem;">Order #${delivery.id}</h4>
          <span class="badge ${delivery.status === 'in_transit' ? 'badge-primary' : 'badge-warning'}" style="${delivery.status === 'in_transit' ? 'background: rgba(249,115,22,0.2); color: var(--brand-primary);' : ''}">${delivery.status.replace('_', ' ').toUpperCase()}</span>
        </div>
        <div class="grid grid-cols-2 gap-sm" style="font-size: 0.875rem; color: var(--text-secondary);">
          <div>
            <p><i class="fa-solid fa-box text-muted"></i> Package: ${delivery.item}</p>
            <p><i class="fa-solid fa-money-bill text-muted"></i> Price: ₦${delivery.price.toFixed(2)}</p>
          </div>
          <div>
            <p><i class="fa-solid fa-location-arrow text-muted"></i> From: ${delivery.pickup}</p>
            <p><i class="fa-solid fa-location-dot text-muted"></i> To: ${delivery.dropoff}</p>
          </div>
        </div>
        <div style="margin-top: 1.5rem; pt-1; border-top: 1px solid var(--glass-border); padding-top: 1rem;">
          <button class="btn btn-secondary btn-sm" onclick="trackOrder('${delivery.id}')" style="padding: 0.5rem 1rem; font-size: 0.875rem;">Track Order</button>
        </div>
      </div>
    `).join('');
  };

  // 4. Create Delivery Submission
  const createForm = document.getElementById('createDeliveryForm');
  if (createForm) {
    createForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const pickup = document.getElementById('pickup').value;
      const dropoff = document.getElementById('dropoff').value;
      const itemType = document.getElementById('itemType').value;
      const weight = document.getElementById('weight').value;

      // Simple mock pricing formula
      const basePrice = 5.00;
      const weightPrice = weight * 1.5;
      const randomDistance = Math.floor(Math.random() * 15) + 5; // 5 to 20 km
      const distancePrice = randomDistance * 0.8;
      const total = basePrice + weightPrice + distancePrice;

      const newDelivery = {
        id: 'DEL-' + Math.floor(1000 + Math.random() * 9000),
        customerId: currentUser.id,
        riderId: null,
        pickup,
        dropoff,
        item: `${itemType} (${weight}kg)`,
        status: 'pending',
        price: total,
        createdAt: new Date().toISOString()
      };

      const allDeliveries = JSON.parse(localStorage.getItem('deliveries')) || [];
      allDeliveries.unshift(newDelivery);
      localStorage.setItem('deliveries', JSON.stringify(allDeliveries));

      // Show success
      alert(`Delivery Order Created! Estimated price: ₦${total.toFixed(2)}`);
      createForm.reset();

      // Auto-switch to overview tab
      document.querySelector('[data-view="view-overview"]').click();
    });
  }

  const refreshDashboardData = () => {
    if (currentUser.role === 'customer') {
      renderCustomerDeliveries();
    } else if (currentUser.role === 'rider') {
      renderRiderDeliveries();
    } else if (currentUser.role === 'admin') {
      renderAdminDeliveries();
    }
  };

  // Initial load
  refreshDashboardData();

  // Make trackOrder available globally
  window.trackOrder = (orderId) => {
    alert('Live tracking for ' + orderId + ' will be implemented in Phase 3!');
    // Ideally we would switch to the track tab
    const trackLink = document.querySelector('[data-view="view-track"]');
    if (trackLink) trackLink.click();
  };
});
