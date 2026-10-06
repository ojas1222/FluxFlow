import './style.css'
import { supabase } from './lib/supabase'

let currentUser = null
let currentProfile = null

// Authentication and Session

async function loadCurrentUser() {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    currentUser = null
    currentProfile = null
    return false
  }

  currentUser = user

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) {
    console.error('Failed to load profile:', error)
    currentProfile = null
  } else {
    currentProfile = profile
  }

  return true
}

// athentication and authorization Page

function showLoginPage() {
  document.querySelector('#app').innerHTML = `
    <div class="auth-container">
      <div class="auth-card">

        <div class="brand auth-brand">
          <h1>FluxFlow</h1>
          <span>ENERGY TOKENIZATION</span>
        </div>

        <h2>Welcome back</h2>

        <p class="subtitle">
          Sign in to access your energy transfer dashboard.
        </p>

        <form id="loginForm">

          <input
            type="email"
            id="loginEmail"
            placeholder="Email address"
            required
          />

          <input
            type="password"
            id="loginPassword"
            placeholder="Password"
            required
          />

          <div class="auth-actions">
            <button type="submit">
              Sign In
            </button>

            <button
              type="button"
              class="secondary"
              id="showRegister"
            >
              Register
            </button>
          </div>

          <p id="message"></p>

        </form>

      </div>
    </div>
  `

  document
    .querySelector('#loginForm')
    .addEventListener('submit', handleLogin)

  document
    .querySelector('#showRegister')
    .addEventListener('click', showRegisterPage)
}

// registration page

function showRegisterPage() {
  document.querySelector('#app').innerHTML = `
    <div class="auth-container">
      <div class="auth-card">

        <div class="brand auth-brand">
          <h1>FluxFlow</h1>
          <span>ENERGY TOKENIZATION</span>
        </div>

        <h2>Create account</h2>

        <p class="subtitle">
          Create an account to access FluxFlow.
        </p>

        <form id="registerForm">

          <input
            type="text"
            id="registerName"
            placeholder="Full name"
            required
          />

          <input
            type="email"
            id="registerEmail"
            placeholder="Email address"
            required
          />

          <input
            type="password"
            id="registerPassword"
            placeholder="Password"
            minlength="6"
            required
          />

          <div class="auth-actions">
            <button type="submit">
              Create Account
            </button>

            <button
              type="button"
              class="secondary"
              id="showLogin"
            >
              Back to Login
            </button>
          </div>

          <p id="message"></p>

        </form>

      </div>
    </div>
  `

  document
    .querySelector('#registerForm')
    .addEventListener('submit', handleRegister)

  document
    .querySelector('#showLogin')
    .addEventListener('click', showLoginPage)
}


// Login / Registration Handlers


async function handleLogin(event) {
  event.preventDefault()

  const email = document.querySelector('#loginEmail').value.trim()
  const password = document.querySelector('#loginPassword').value

  const message = document.querySelector('#message')

  message.textContent = 'Signing in...'

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    message.textContent = error.message
    return
  }

  await loadCurrentUser()
  showDashboard()
}

async function handleRegister(event) {
  event.preventDefault()

  const name = document.querySelector('#registerName').value.trim()
  const email = document.querySelector('#registerEmail').value.trim()
  const password = document.querySelector('#registerPassword').value

  const message = document.querySelector('#message')

  message.textContent = 'Creating account...'

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
      },
    },
  })

  if (error) {
    message.textContent = error.message
    return
  }

  message.textContent =
    'Account created. Please verify your email before signing in.'
}


// Application Shell


function renderApplicationShell(content, activePage = 'dashboard') {
  document.querySelector('#app').innerHTML = `
    <div class="app-layout">

      <aside class="sidebar">

        <div>
          <div class="brand">
            <h1>FluxFlow</h1>
            <span>ENERGY TOKENIZATION</span>
          </div>

          <nav>

            <button
              class="nav-item ${activePage === 'dashboard' ? 'active' : ''}"
              data-page="dashboard"
            >
              Dashboard
            </button>

            <button
              class="nav-item ${activePage === 'transfer' ? 'active' : ''}"
              data-page="transfer"
            >
              Start Transfer
            </button>

            <button
              class="nav-item ${activePage === 'tokens' ? 'active' : ''}"
              data-page="tokens"
            >
              Energy Tokens
            </button>

            <button
              class="nav-item ${activePage === 'transactions' ? 'active' : ''}"
              data-page="transactions"
            >
              Transactions
            </button>

          </nav>
        </div>

        <div class="sidebar-footer">

          <div class="user-info">
            <strong>
              ${currentProfile?.name || currentUser?.email || 'User'}
            </strong>

            <span>
              ${currentUser?.email || ''}
            </span>
          </div>

          <button
            class="logout-button"
            id="logoutButton"
          >
            Logout
          </button>

        </div>

      </aside>

      <main class="main-content">
        ${content}
      </main>

    </div>
  `

  document.querySelectorAll('.nav-item').forEach((button) => {
    button.addEventListener('click', () => {
      const page = button.dataset.page

      if (page === 'dashboard') {
        showDashboard()
      } else if (page === 'transfer') {
        showTransferPage()
      } else if (page === 'tokens') {
        showPlaceholderPage(
          'Energy Tokens',
          'View and manage your measured energy tokens.',
          'tokens'
        )
      } else if (page === 'transactions') {
        showPlaceholderPage(
          'Transactions',
          'View the history of energy token transfers.',
          'transactions'
        )
      }
    })
  })

  document
    .querySelector('#logoutButton')
    .addEventListener('click', handleLogout)
}


// Dashboard


async function getLatestTransfer() {
  const { data, error } = await supabase
    .from('transfers')
    .select('*')
    .or(`seller_id.eq.${currentUser.id},consumer_id.eq.${currentUser.id}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('Failed to load latest transfer:', error)
    return null
  }

  return data
}

async function showDashboard() {
  const latestTransfer = await getLatestTransfer()

  const transferStatus =
    latestTransfer?.status || 'No active transfer'

  const requestedEnergy =
    latestTransfer?.requested_energy_wh ?? 0

  const receivedEnergy =
    latestTransfer?.energy_received_wh ?? 0

  const efficiency =
    latestTransfer?.efficiency_percent ?? 0

  renderApplicationShell(
    `
      <section class="page-header">
        <div>
          <span class="eyebrow">SYSTEM OVERVIEW</span>

          <h2>
            Dashboard
          </h2>

          <p>
            Welcome, ${currentProfile?.name || 'User'}.
          </p>
        </div>
      </section>

      <section class="stats-grid">

        <div class="stat-card">
          <span class="stat-label">
            Energy Balance
          </span>

          <strong>
            0.00 Wh
          </strong>

          <small>
            Available token balance
          </small>
        </div>

        <div class="stat-card">
          <span class="stat-label">
            Energy Sent
          </span>

          <strong>
            0.00 Wh
          </strong>

          <small>
            Measured transfer output
          </small>
        </div>

        <div class="stat-card">
          <span class="stat-label">
            Energy Received
          </span>

          <strong>
            ${Number(receivedEnergy).toFixed(2)} Wh
          </strong>

          <small>
            Measured receiver energy
          </small>
        </div>

        <div class="stat-card">
          <span class="stat-label">
            Efficiency
          </span>

          <strong>
            ${Number(efficiency).toFixed(1)}%
          </strong>

          <small>
            Transfer efficiency
          </small>
        </div>

      </section>

      <section class="content-grid">

        <div class="panel">

          <div class="panel-header">
            <div>
              <span class="eyebrow">
                TRANSFER
              </span>

              <h3>
                Current Transfer
              </h3>
            </div>

            <span class="status-badge offline">
              ${transferStatus.toUpperCase()}
            </span>
          </div>

          ${
            latestTransfer
              ? `
                <div class="transfer-details">

                  <div class="transfer-id-field">
                    <span>Transfer ID</span>
                    <strong title="${latestTransfer.id}">
                      ${latestTransfer.id.slice(0, 8)}...${latestTransfer.id.slice(-4)}
                    </strong>
                  </div>

                  <div>
                    <span>Requested</span>
                    <strong>
                      ${Number(requestedEnergy).toFixed(2)} Wh
                    </strong>
                  </div>

                  <div>
                    <span>Received</span>
                    <strong>
                      ${Number(receivedEnergy).toFixed(2)} Wh
                    </strong>
                  </div>

                  <div>
                    <span>Status</span>
                    <strong>
                      ${transferStatus.toUpperCase()}
                    </strong>
                  </div>

                  <div>
                    <span>Efficiency</span>
                    <strong>
                      ${Number(efficiency).toFixed(1)}%
                    </strong>
                  </div>

                </div>
              `
              : `
                <div class="empty-state">

                  <h3>
                    No active transfer
                  </h3>

                  <p>
                    Start a transfer session to begin
                    measuring wireless energy transfer.
                  </p>

                  <button
                    class="primary-button"
                    id="dashboardStartTransfer"
                  >
                    Start Transfer
                  </button>

                </div>
              `
          }

        </div>

        <div class="panel">

          <div class="panel-header">
            <div>
              <span class="eyebrow">
                HARDWARE
              </span>

              <h3>
                Device Status
              </h3>
            </div>

            <span class="status-badge offline">
              OFFLINE
            </span>
          </div>

          <div class="device-placeholder">

            <div class="device-icon">
              ESP32
            </div>

            <h3>
              Device not connected
            </h3>

            <p>
              The ESP32 measurement device will appear
              here once it connects to FluxFlow.
            </p>

          </div>

        </div>

      </section>
    `,
    'dashboard'
  )

  const startButton = document.querySelector(
    '#dashboardStartTransfer'
  )

  if (startButton) {
    startButton.addEventListener('click', showTransferPage)
  }
}


// Start Transfer


function showTransferPage() {
  renderApplicationShell(
    `
      <section class="page-header transfer-page-header">
        <div>
          <span class="eyebrow">
            ENERGY TRANSFER
          </span>

          <h2>
            Start a Transfer
          </h2>

          <p>
            Create a transfer session for the wireless energy system.
          </p>
        </div>
      </section>

      <section class="transfer-workspace">

        <div class="panel form-panel">

          <div class="form-header">

            <span class="eyebrow">
              TRANSFER CONFIGURATION
            </span>

            <h3>
              Configure Energy Transfer
            </h3>

            <p>
              Enter the amount of energy you want the receiver
              to receive. Actual sent and received energy will
              be measured later by the ESP32.
            </p>

          </div>

          <form id="transferForm">

            <label for="requestedEnergy">
              Requested Energy
            </label>

            <div class="input-with-unit">

              <input
                type="number"
                id="requestedEnergy"
                min="0.01"
                step="0.01"
                placeholder="e.g. 5"
                required
              />

              <span>
                Wh
              </span>

            </div>

            <div class="info-box">

              <strong>
                How this works
              </strong>

              <p>
                This creates a transfer session. During the
                physical transfer, the ESP32 will measure the
                electrical energy sent and received. FluxFlow
                will then calculate the transfer efficiency
                and generate an energy token based on the
                measured received energy.
              </p>

            </div>

            <div class="form-actions">

              <button
                type="button"
                class="secondary-button"
                id="cancelTransfer"
              >
                Cancel
              </button>

              <button
                type="submit"
                class="primary-button"
              >
                Create Transfer
              </button>

            </div>

            <p id="transferMessage"></p>

          </form>

        </div>

      </section>
    `,
    'transfer'
  )

  document
    .querySelector('#transferForm')
    .addEventListener('submit', createTransfer)

  document
    .querySelector('#cancelTransfer')
    .addEventListener('click', showDashboard)
}


// Transfer Creation


async function createTransfer(event) {
  event.preventDefault()

  const input = document.querySelector('#requestedEnergy')
  const message = document.querySelector('#transferMessage')
  const submitButton = event.submitter

  const requestedEnergy = Number(input.value)

  if (!requestedEnergy || requestedEnergy <= 0) {
    message.textContent =
      'Please enter a valid energy value greater than zero.'
    return
  }

  submitButton.disabled = true
  message.textContent = 'Creating transfer session...'

  const { error } = await supabase
    .from('transfers')
    .insert({
      seller_id: currentUser.id,
      requested_energy_wh: requestedEnergy,
      status: 'pending',
      start_time: new Date().toISOString(),
    })

  if (error) {
    console.error('Transfer creation failed:', error)

    message.textContent =
      'Unable to create transfer. Please try again.'

    submitButton.disabled = false
    return
  }

  message.textContent =
    'Transfer session created successfully.'

  setTimeout(() => {
    showDashboard()
  }, 700)
}


// Placeholder Pages


function showPlaceholderPage(title, description, activePage) {
  renderApplicationShell(
    `
      <section class="page-header">
        <div>
          <span class="eyebrow">
            FLUXFLOW
          </span>

          <h2>
            ${title}
          </h2>

          <p>
            ${description}
          </p>
        </div>
      </section>

      <section class="panel">

        <div class="empty-state large">

          <h3>
            Module in development
          </h3>

          <p>
            This section will be connected to the
            FluxFlow energy token system as the project
            implementation progresses.
          </p>

        </div>

      </section>
    `,
    activePage
  )
}

// Logout

async function handleLogout() {
  await supabase.auth.signOut()

  currentUser = null
  currentProfile = null

  showLoginPage()
}

// Application Initialization

async function initializeApplication() {
  const authenticated = await loadCurrentUser()

  if (authenticated) {
    showDashboard()
  } else {
    showLoginPage()
  }
}

initializeApplication()