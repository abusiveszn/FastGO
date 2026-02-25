/**
 * Main JavaScript File
 * Handles global logic, mock database initialization in localStorage, and common UI interactions.
 */

// Initialize Mock Database if it doesn't exist
const initMockDB = () => {
  if (!localStorage.getItem('users')) {
    const mockUsers = [
      { id: 1, name: 'Admin User', email: 'admin@fastgo.com', role: 'admin', password: 'password123' },
      { id: 2, name: 'John Customer', email: 'customer@test.com', role: 'customer', password: 'password123' },
      { id: 3, name: 'Mike Rider', email: 'rider@test.com', role: 'rider', password: 'password123', status: 'available' }
    ];
    localStorage.setItem('users', JSON.stringify(mockUsers));
  }

  if (!localStorage.getItem('deliveries')) {
    const mockDeliveries = [
      {
        id: 'DEL-1001',
        customerId: 2,
        riderId: null,
        pickup: '12 Admiralty Way, Lekki Phase 1',
        dropoff: '45 Allen Avenue, Ikeja',
        item: 'Documents',
        status: 'pending',
        price: 15.50,
        createdAt: new Date().toISOString()
      },
      {
        id: 'DEL-1002',
        customerId: 2,
        riderId: 3,
        pickup: 'Balogun Market, Lagos Island',
        dropoff: 'Garki Area 11, Abuja',
        item: 'Package (Medium)',
        status: 'in_transit',
        price: 24.00,
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ];
    localStorage.setItem('deliveries', JSON.stringify(mockDeliveries));
  }
};

// Intersection Observer for scroll animations
const initScrollAnimations = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('slide-up');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    el.style.opacity = '0'; // Ensure it's hidden before animation
    observer.observe(el);
  });
};

// Navbar Scroll Effect
const initNavbar = () => {
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.style.padding = '0.75rem 0';
        navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)';
      } else {
        navbar.style.padding = '1.5rem 0';
        navbar.style.boxShadow = 'none';
      }
    });
  }
};

// Run initializations when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initMockDB();
  initScrollAnimations();
  initNavbar();
});
