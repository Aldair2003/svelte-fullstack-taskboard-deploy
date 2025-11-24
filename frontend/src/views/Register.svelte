<script lang="ts">
	import DarkModeToggle from '../lib/components/DarkModeToggle.svelte';
	import { AuthController } from '../controllers/AuthController';
	import { auth } from '../lib/firebase';
	import { onAuthStateChanged } from 'firebase/auth';
	import { onMount } from 'svelte';
	import { notificationStore } from '../stores/notificationStore';
	import { getFirebaseErrorMessage } from '../lib/utils/authErrors';

	let email = '';
	let password = '';
	let confirmPassword = '';
	let loading = false;
	let error = '';
	let showPassword = false;
	let showConfirmPassword = false;

	onMount(() => {
		const unsubscribe = onAuthStateChanged(auth, (user) => {
			if (user) {
				notificationStore.show('Ya tienes una sesión activa', 'info');
			}
		});
		return () => unsubscribe();
	});

	async function handleSubmit() {
		loading = true;
		error = '';

		try {
			if (password !== confirmPassword) {
				throw new Error('Las contraseñas no coinciden');
			}
			await AuthController.register(email, password);
			notificationStore.show('¡Registro exitoso! Revisa tu correo para confirmar tu cuenta.', 'success');
		} catch (err) {
			const firebaseMessage = getFirebaseErrorMessage(err);
			const message = firebaseMessage ?? (err instanceof Error ? err.message : 'Ocurrió un error al registrar la cuenta');
			error = message;
			notificationStore.show(message, 'error');
		} finally {
			loading = false;
		}
	}

	async function handleGoogleLogin() {
		loading = true;
		error = '';
		try {
			await AuthController.loginWithGoogle();
			notificationStore.show('Sesión iniciada con Google', 'success');
		} catch (err) {
			const firebaseMessage = getFirebaseErrorMessage(err);
			// Si el usuario cerró el popup, no mostrar error
			if (firebaseMessage === null) {
				// No hacer nada, fue una acción intencional del usuario
			} else {
				const message = firebaseMessage || 'Error al iniciar sesión con Google';
				error = message;
				notificationStore.show(message, 'error');
			}
			loading = false;
		}
	}
</script>

<div class="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4 transition-colors relative overflow-hidden">
	<div class="absolute top-4 right-4 z-10">
		<DarkModeToggle />
	</div>

	<!-- Animated Waves Background -->
	<div class="waves-background">
		<svg
			version="1.1"
			xmlns="http://www.w3.org/2000/svg"
			xmlns:xlink="http://www.w3.org/1999/xlink"
			x="0px"
			y="0px"
			width="100%"
			height="100%"
			viewBox="0 0 1600 900"
		>
			<defs>
				<path
					id="wave"
					fill="rgba(162, 64, 255, 0.6)"
					d="M-363.852,502.589c0,0,236.988-41.997,505.475,0
      s371.981,38.998,575.971,0s293.985-39.278,505.474,5.859s493.475,48.368,716.963-4.995v560.106H-363.852V502.589z"
				/>
			</defs>
			<g>
				<use xlink:href="#wave" opacity="0.4">
					<animateTransform
						attributeName="transform"
						attributeType="XML"
						type="translate"
						dur="8s"
						calcMode="spline"
						values="270 230; -334 180; 270 230"
						keyTimes="0; .5; 1"
						keySplines="0.42, 0, 0.58, 1.0;0.42, 0, 0.58, 1.0"
						repeatCount="indefinite"
					/>
				</use>
				<use xlink:href="#wave" opacity="0.6">
					<animateTransform
						attributeName="transform"
						attributeType="XML"
						type="translate"
						dur="6s"
						calcMode="spline"
						values="-270 230;243 220;-270 230"
						keyTimes="0; .6; 1"
						keySplines="0.42, 0, 0.58, 1.0;0.42, 0, 0.58, 1.0"
						repeatCount="indefinite"
					/>
				</use>
				<use xlink:href="#wave" opacity="0.9">
					<animateTransform
						attributeName="transform"
						attributeType="XML"
						type="translate"
						dur="4s"
						calcMode="spline"
						values="0 230;-140 200;0 230"
						keyTimes="0; .4; 1"
						keySplines="0.42, 0, 0.58, 1.0;0.42, 0, 0.58, 1.0"
						repeatCount="indefinite"
					/>
				</use>
			</g>
		</svg>
	</div>

	<div class="login-card">
		<!-- Logo/Icon -->
		<div class="logo-container">
			<div class="logo-icon">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="32"
					height="32"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
			</div>
		</div>

		<!-- Header -->
		<div class="header">
			<h2>Únete a nosotros</h2>
			<h3>Crea tu cuenta y comienza</h3>
		</div>

		<!-- Error Message -->
		{#if error}
			<div class="error-message" role="alert">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="20"
					height="20"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<circle cx="12" cy="12" r="10" />
					<line x1="12" y1="8" x2="12" y2="12" />
					<line x1="12" y1="16" x2="12.01" y2="16" />
				</svg>
				<span>{error}</span>
			</div>
		{/if}

		<!-- Form -->
		<form on:submit|preventDefault={handleSubmit} class="login-form">
			<!-- Email Input -->
			<div class="input-group">
				<div class="input-wrapper">
					<svg
						class="input-icon"
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
						<polyline points="22,6 12,13 2,6" />
					</svg>
					<input
						id="email"
						type="email"
						bind:value={email}
						required
						class="input-field"
						placeholder="Correo electrónico"
					/>
				</div>
			</div>

			<!-- Password Input -->
			<div class="input-group">
				<div class="input-wrapper">
					<svg
						class="input-icon"
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
						<path d="M7 11V7a5 5 0 0 1 10 0v4" />
					</svg>
					{#if showPassword}
						<input
							id="password"
							type="text"
							bind:value={password}
							required
							class="input-field"
							placeholder="Contraseña"
							minlength="6"
						/>
					{:else}
						<input
							id="password"
							type="password"
							bind:value={password}
							required
							class="input-field"
							placeholder="Contraseña"
							minlength="6"
						/>
					{/if}
					<button
						type="button"
						class="password-toggle"
						on:click|preventDefault={() => (showPassword = !showPassword)}
						tabindex="-1"
						aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
					>
						{#if showPassword}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
								<line x1="1" y1="1" x2="23" y2="23" />
							</svg>
						{:else}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
								<circle cx="12" cy="12" r="3" />
							</svg>
						{/if}
					</button>
				</div>
			</div>

			<!-- Confirm Password Input -->
			<div class="input-group">
				<div class="input-wrapper">
					<svg
						class="input-icon"
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
						<path d="M7 11V7a5 5 0 0 1 10 0v4" />
					</svg>
					{#if showConfirmPassword}
						<input
							id="confirmPassword"
							type="text"
							bind:value={confirmPassword}
							required
							class="input-field"
							placeholder="Repetir contraseña"
							minlength="6"
						/>
					{:else}
						<input
							id="confirmPassword"
							type="password"
							bind:value={confirmPassword}
							required
							class="input-field"
							placeholder="Repetir contraseña"
							minlength="6"
						/>
					{/if}
					<button
						type="button"
						class="password-toggle"
						on:click|preventDefault={() => (showConfirmPassword = !showConfirmPassword)}
						tabindex="-1"
						aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
					>
						{#if showConfirmPassword}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
								<line x1="1" y1="1" x2="23" y2="23" />
							</svg>
						{:else}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
								<circle cx="12" cy="12" r="3" />
							</svg>
						{/if}
					</button>
				</div>
			</div>

			<!-- Submit Button -->
			<button type="submit" class="submit-button" disabled={loading}>
				{#if loading}
					<svg class="spinner" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
						<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" opacity="0.25" />
						<path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" opacity="0.75" />
					</svg>
					<span>Cargando...</span>
				{:else}
					<span>Crear Cuenta</span>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<line x1="5" y1="12" x2="19" y2="12" />
						<polyline points="12 5 19 12 12 19" />
					</svg>
				{/if}
			</button>
		</form>

		<!-- Divider -->
		<div class="divider">
			<div class="divider-line"></div>
			<span class="divider-text">O continúa con</span>
			<div class="divider-line"></div>
		</div>

		<!-- Google Button -->
		<button
			on:click={handleGoogleLogin}
			class="google-button"
			disabled={loading}
		>
			<svg class="google-icon" viewBox="0 0 24 24">
				<path
					fill="currentColor"
					d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
				/>
				<path
					fill="currentColor"
					d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
				/>
				<path
					fill="currentColor"
					d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
				/>
				<path
					fill="currentColor"
					d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
				/>
			</svg>
			Continuar con Google
		</button>

		<!-- Footer -->
		<p class="login-footer">
			¿Ya tienes cuenta? 
			<a 
				href="/login" 
				class="link-button"
				on:click|preventDefault={(e) => {
					if (typeof window !== 'undefined' && (window as any).navigate) {
						(window as any).navigate('/login');
					} else {
						window.location.href = '/login';
					}
				}}
			>
				Inicia sesión
			</a>
		</p>
	</div>
</div>

<style>
	:root {
		--color-primary: #a240ff;
		--color-primary-hover: #8b2eff;
		--color-muted: #a392b3;
	}

	.waves-background {
		position: fixed;
		z-index: 0;
		top: 40%;
		left: 50%;
		right: 0;
		bottom: -40vh;
		translate: -50% 0;
		width: 150vw;
		pointer-events: none;
		opacity: 0;
		animation: fadeInWaves 0.8s ease-in-out 0.2s forwards;
	}

	.waves-background svg {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		transform: scaleY(3) scaleX(2.25);
		transform-origin: bottom;
		box-sizing: border-box;
		display: block;
		pointer-events: none;
	}

	@keyframes fadeInWaves {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.login-card {
		position: relative;
		z-index: 2;
		background: rgb(255 255 255 / 95%);
		backdrop-filter: blur(20px);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.1);
		border-radius: 24px;
		padding: 36px 32px;
		width: 100%;
		max-width: 400px;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		animation: slideUp 0.5s ease-out;
		transition: all 0.3s ease;
	}

	:global(.dark) .login-card {
		background: rgb(17 24 39 / 95%);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05);
	}

	.logo-container {
		margin-bottom: 16px;
	}

	.logo-icon {
		width: 56px;
		height: 56px;
		border-radius: 14px;
		background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
		display: flex;
		align-items: center;
		justify-content: center;
		color: white;
		box-shadow: 0 8px 24px rgba(162, 64, 255, 0.3);
		transition: transform 0.3s ease;
	}

	.logo-icon:hover {
		transform: scale(1.05);
	}

	.header {
		margin-bottom: 24px;
	}

	.header h2 {
		font-size: 24px;
		font-weight: 700;
		margin: 0 0 4px;
		color: #1f2937;
		transition: color 0.3s;
	}

	:global(.dark) .header h2 {
		color: #f9fafb;
	}

	.header h3 {
		font-size: 13px;
		font-weight: 400;
		margin: 0;
		color: var(--color-muted);
	}

	.error-message {
		width: 100%;
		margin-bottom: 24px;
		padding: 12px 16px;
		background: rgba(239, 68, 68, 0.1);
		border: 1px solid rgba(239, 68, 68, 0.3);
		border-radius: 12px;
		color: #dc2626;
		font-size: 14px;
		display: flex;
		align-items: center;
		gap: 8px;
		animation: shake 0.5s ease;
	}

	:global(.dark) .error-message {
		background: rgba(239, 68, 68, 0.2);
		border-color: rgba(239, 68, 68, 0.4);
		color: #fca5a5;
	}

	.login-form {
		display: grid;
		gap: 16px;
		width: 100%;
		margin-bottom: 24px;
	}

	.input-group {
		position: relative;
	}

	.input-wrapper {
		position: relative;
		width: 100%;
		display: flex;
		align-items: center;
	}

	.input-icon {
		position: absolute;
		left: 16px;
		color: var(--color-muted);
		transition: color 0.3s;
		pointer-events: none;
		z-index: 1;
	}

	.input-field {
		width: 100%;
		height: 50px;
		font-family: inherit;
		font-size: 15px;
		padding: 0 16px 0 48px;
		border: 2px solid transparent;
		border-radius: 12px;
		background: #f3f4f6;
		outline: none;
		color: #1f2937;
		transition: all 0.3s;
	}

	:global(.dark) .input-field {
		background: #1f2937;
		color: #f9fafb;
	}

	.input-field:focus {
		border-color: var(--color-primary);
		background: white;
		box-shadow: 0 0 0 4px rgba(162, 64, 255, 0.1);
	}

	:global(.dark) .input-field:focus {
		background: #111827;
	}

	.input-wrapper:has(.input-field:focus) .input-icon {
		color: var(--color-primary);
	}

	.password-toggle {
		position: absolute;
		right: 16px;
		background: none;
		border: none;
		color: var(--color-muted);
		cursor: pointer;
		padding: 4px;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: color 0.3s;
		z-index: 1;
	}

	.password-toggle:hover {
		color: var(--color-primary);
	}

	.submit-button {
		position: relative;
		height: 50px;
		color: white;
		font-size: 15px;
		font-weight: 600;
		font-family: inherit;
		background: var(--color-primary);
		border: 0;
		border-radius: 12px;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		transition: all 0.3s;
		overflow: hidden;
	}

	.submit-button:hover:not(:disabled) {
		background: var(--color-primary-hover);
		transform: translateY(-2px);
		box-shadow: 0 12px 24px rgba(162, 64, 255, 0.4);
	}

	.submit-button:active:not(:disabled) {
		transform: translateY(0);
	}

	.submit-button:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.spinner {
		animation: spin 1s linear infinite;
	}

	.divider {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		margin-bottom: 24px;
	}

	.divider-line {
		flex: 1;
		height: 1px;
		background: rgba(163, 146, 179, 0.3);
	}

	.divider-text {
		font-size: 14px;
		color: var(--color-muted);
	}

	.google-button {
		width: 100%;
		height: 50px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		background: rgba(163, 146, 179, 0.1);
		border: 2px solid rgba(163, 146, 179, 0.2);
		border-radius: 12px;
		color: #1f2937;
		font-size: 15px;
		font-weight: 500;
		font-family: inherit;
		cursor: pointer;
		transition: all 0.3s;
	}

	:global(.dark) .google-button {
		background: rgba(163, 146, 179, 0.15);
		border-color: rgba(163, 146, 179, 0.3);
		color: #f9fafb;
	}

	.google-button:hover:not(:disabled) {
		background: rgba(163, 146, 179, 0.2);
		border-color: rgba(163, 146, 179, 0.4);
		transform: translateY(-2px);
		box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
	}

	.google-button:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.google-icon {
		width: 20px;
		height: 20px;
	}

	.login-footer {
		margin-top: 24px;
		font-size: 14px;
		color: var(--color-muted);
	}

	.link-button {
		background: none;
		border: none;
		color: var(--color-primary);
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
		text-decoration: none;
		font-family: inherit;
		padding: 0;
		transition: all 0.3s;
	}

	.link-button:hover {
		color: var(--color-primary-hover);
		text-decoration: underline;
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(30px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes shake {
		0%, 100% {
			transform: translateX(0);
		}
		10%, 30%, 50%, 70%, 90% {
			transform: translateX(-5px);
		}
		20%, 40%, 60%, 80% {
			transform: translateX(5px);
		}
	}

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

	/* Responsive adjustments */
	@media (max-width: 768px) {
		.waves-background {
			width: 200vw;
		}
		
		.waves-background svg {
			transform: scaleY(2.5) scaleX(2);
		}

		.login-card {
			padding: 40px 32px;
			max-width: 100%;
			border-radius: 20px;
		}

		.header h2 {
			font-size: 24px;
		}
	}

	@media (max-width: 480px) {
		.waves-background {
			width: 250vw;
		}
		
		.waves-background svg {
			transform: scaleY(2) scaleX(1.8);
		}

		.login-card {
			padding: 32px 24px;
			border-radius: 16px;
		}

		.header h2 {
			font-size: 22px;
		}

		.logo-icon {
			width: 56px;
			height: 56px;
		}
	}
</style>

