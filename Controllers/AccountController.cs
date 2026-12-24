using GameVault_WAF_Project.Models;
using GameVault_WAF_Project.Services;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
namespace GameVault_WAF_Project.Controllers;
public class AccountController(StoreRepository store) : Controller
{
    [HttpGet] public IActionResult Login(string? returnUrl = null) { if (User.Identity?.IsAuthenticated == true) return RedirectToAction("Index", "Home"); returnUrl = Url.IsLocalUrl(returnUrl) ? returnUrl : null; return View(new LoginForm { ReturnUrl = returnUrl }); }
    [HttpPost] public async Task<IActionResult> Login(LoginForm model)
    {
        if (!ModelState.IsValid) return View(model);
        var user = store.UserByEmail(model.Email);
        if (user == null || !StoreRepository.VerifyPassword(model.Password, user.PasswordHash)) { ModelState.AddModelError("", "Incorrect email or password."); return View(model); }
        await SignIn(user); if (Url.IsLocalUrl(model.ReturnUrl)) return LocalRedirect(model.ReturnUrl!);
        return RedirectToAction("Index", user.Role == "Admin" ? "Admin" : "Home");
    }
    [HttpGet] public IActionResult Register() { if (User.Identity?.IsAuthenticated == true) return RedirectToAction("Index", "Home"); return View(new RegisterForm()); }
    [HttpPost] public async Task<IActionResult> Register(RegisterForm model)
    {
        if (!ModelState.IsValid) return View(model);
        if (!store.Register(model, out var user)) { ModelState.AddModelError(nameof(model.Email), "Email address is already registered."); return View(model); }
        await SignIn(user!); return RedirectToAction("Index", "Home");
    }
    private async Task SignIn(StoreUser user)
    {
        var claims = new[] { new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()), new Claim(ClaimTypes.Name, user.Name), new Claim(ClaimTypes.Email, user.Email), new Claim(ClaimTypes.Role, user.Role) };
        await HttpContext.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme)));
    }
    [HttpPost] public async Task<IActionResult> Logout() { await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme); return RedirectToAction("Index", "Home"); }
    [Authorize] [HttpGet] public IActionResult Profile() => View(store.UserById(int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!)));
    [Authorize] [HttpPost] public IActionResult Profile(string name, string? phone)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Length > 100 || (phone?.Length ?? 0) > 25) { TempData["Error"] = "Invalid profile details."; return RedirectToAction(nameof(Profile)); }
        store.UpdateProfile(int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!), name, phone); TempData["Success"] = "Profile updated."; return RedirectToAction(nameof(Profile));
    }
    [Authorize] [HttpPost] public IActionResult ChangePassword(string currentPassword, string newPassword, string confirmPassword)
    {
        if (string.IsNullOrWhiteSpace(newPassword) || newPassword.Length < 8 || newPassword != confirmPassword || !store.ChangePassword(int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!), currentPassword, newPassword)) TempData["Error"] = "Password change failed. Check your current password and confirmation.";
        else TempData["Success"] = "Password updated.";
        return RedirectToAction(nameof(Profile));
    }
    public IActionResult AccessDenied() => View();
}
