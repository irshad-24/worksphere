import { test, expect } from "@playwright/test";

import type { Page } from "@playwright/test";

import {
  registerTestUser,
  setupTaskWorkspace,
  loginAs,
} from "./helpers";

import {
  createRoleUser,
} from "./security-helpers";

const DESKTOP = {
  width: 1440,
  height: 900,
};

const TABLET = {
  width: 768,
  height: 1024,
};

const MOBILE = {
  width: 390,
  height: 844,
};

function mainNavigation(page: Page) {
  return page.getByRole("navigation", {
    name: "Main navigation",
    exact: true,
  });
}

function mobileMenuButton(page: Page) {
  return page.getByRole("button", {
    name: "Open navigation",
    exact: true,
  });
}

function mobileDrawer(page: Page) {
  return page.getByRole("dialog", {
    name: "Main navigation",
    exact: true,
  });
}

async function expectNoHorizontalOverflow(
  page: Page
) {
  await expect
    .poll(async () => {
      return page.evaluate(() => {
        const root = document.documentElement;

        return root.scrollWidth - root.clientWidth;
      });
    })
    .toBeLessThanOrEqual(1);
}

test.describe("WorkSphere responsive navigation E2E", () => {
  // TEST 1
  test("displays the desktop sidebar and workspace navigation", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(DESKTOP);

    const { user, organization } =
      await setupTaskWorkspace(request);

    await loginAs(
      page,
      user.email,
      user.password
    );

    const navigation = mainNavigation(page);

    await expect(navigation).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Dashboard",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Organizations",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Projects",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Tasks",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Administration",
        exact: true,
      })
    ).toHaveCount(0);

    await expect(
      page.getByRole("combobox", {
        name: "Select organization",
      })
    ).toContainText(organization.name);

    await expect(
      mobileMenuButton(page)
    ).toBeHidden();
  });

  // TEST 2
  test("highlights the currently active navigation link", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(DESKTOP);

    const { user } =
      await setupTaskWorkspace(request);

    await loginAs(
      page,
      user.email,
      user.password
    );

    const navigation = mainNavigation(page);

    const dashboardLink =
      navigation.getByRole("link", {
        name: "Dashboard",
        exact: true,
      });

    const organizationsLink =
      navigation.getByRole("link", {
        name: "Organizations",
        exact: true,
      });

    const projectsLink =
      navigation.getByRole("link", {
        name: "Projects",
        exact: true,
      });

    await expect(
      dashboardLink
    ).toHaveAttribute("aria-current", "page");

    await organizationsLink.click();

    await expect(page).toHaveURL(
      /\/organizations$/
    );

    await expect(
      organizationsLink
    ).toHaveAttribute("aria-current", "page");

    await expect(
      dashboardLink
    ).not.toHaveAttribute("aria-current", "page");

    await projectsLink.click();

    await expect(page).toHaveURL(
      /\/projects$/
    );

    await expect(
      projectsLink
    ).toHaveAttribute("aria-current", "page");

    await expect(
      organizationsLink
    ).not.toHaveAttribute("aria-current", "page");
  });

  // TEST 3
  test("hides the desktop sidebar on mobile devices", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(MOBILE);

    const { user } =
      await setupTaskWorkspace(request);

    await loginAs(
      page,
      user.email,
      user.password
    );

    await expect(
      page.getByRole("heading", {
        name: "Organization Overview",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      mainNavigation(page)
    ).toBeHidden();

    await expect(
      mobileMenuButton(page)
    ).toBeVisible();

    await expect(
      mobileDrawer(page)
    ).toBeHidden();

    await expect(
      page.getByRole("button", {
        name: "Logout",
        exact: true,
      })
    ).toBeVisible();
  });

  // TEST 4
  test("opens and closes the mobile navigation drawer", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(MOBILE);

    const { user } =
      await setupTaskWorkspace(request);

    await loginAs(
      page,
      user.email,
      user.password
    );

    await mobileMenuButton(page).click();

    const drawer = mobileDrawer(page);

    await expect(drawer).toBeVisible();

    const navigation = drawer.getByRole(
      "navigation",
      {
        name: "Main navigation",
        exact: true,
      }
    );

    await expect(
      navigation.getByRole("link", {
        name: "Dashboard",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Organizations",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Projects",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Tasks",
        exact: true,
      })
    ).toBeVisible();

    await drawer
      .getByRole("button", {
        name: "Close",
        exact: true,
      })
      .click();

    await expect(drawer).toBeHidden();

    await expect(
      mobileMenuButton(page)
    ).toBeVisible();
  });

  // TEST 5
  test("navigates between pages and automatically closes the mobile drawer", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(MOBILE);

    const { user } =
      await setupTaskWorkspace(request);

    await loginAs(
      page,
      user.email,
      user.password
    );

    await mobileMenuButton(page).click();

    await mobileDrawer(page)
      .getByRole("link", {
        name: "Organizations",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(
      /\/organizations$/
    );

    await expect(
      mobileDrawer(page)
    ).toBeHidden();

    await expect(
      page.getByRole("heading", {
        name: "Organizations",
        exact: true,
      })
    ).toBeVisible();

    await mobileMenuButton(page).click();

    await expect(
      mobileDrawer(page).getByRole("link", {
        name: "Organizations",
        exact: true,
      })
    ).toHaveAttribute("aria-current", "page");

    await mobileDrawer(page)
      .getByRole("link", {
        name: "Tasks",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(
      /\/tasks$/
    );

    await expect(
      mobileDrawer(page)
    ).toBeHidden();

    await expect(
      page.getByRole("heading", {
        name: "Task Management",
        exact: true,
      })
    ).toBeVisible();
  });

  // TEST 6
  test("supports keyboard navigation and Escape key dismissal", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(MOBILE);

    const { user } =
      await setupTaskWorkspace(request);

    await loginAs(
      page,
      user.email,
      user.password
    );

    const menuButton = mobileMenuButton(page);

    await menuButton.focus();

    await expect(menuButton).toBeFocused();

    await page.keyboard.press("Enter");

    await expect(
      mobileDrawer(page)
    ).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(
      mobileDrawer(page)
    ).toBeHidden();

    await expect(
      menuButton
    ).toBeFocused();
  });

  // TEST 7
  test("adapts navigation correctly between tablet and desktop layouts", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(TABLET);

    const { user } =
      await setupTaskWorkspace(request);

    await loginAs(
      page,
      user.email,
      user.password
    );

    await expect(
      mainNavigation(page)
    ).toBeHidden();

    await expect(
      mobileMenuButton(page)
    ).toBeVisible();

    await mobileMenuButton(page).click();

    await expect(
      mobileDrawer(page)
    ).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(
      mobileDrawer(page)
    ).toBeHidden();

    await page.setViewportSize(DESKTOP);

    await expect(
      mainNavigation(page)
    ).toBeVisible();

    await expect(
      mobileMenuButton(page)
    ).toBeHidden();

    await page.setViewportSize(TABLET);

    await expect(
      mainNavigation(page)
    ).toBeHidden();

    await expect(
      mobileMenuButton(page)
    ).toBeVisible();
  });

  // TEST 8
  test("renders the mobile dashboard without horizontal overflow", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(MOBILE);

    const { user } =
      await setupTaskWorkspace(request);

    await loginAs(
      page,
      user.email,
      user.password
    );

    await expect(
      page.getByRole("heading", {
        name: "Organization Overview",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByRole("progressbar", {
        name: "Task completion",
        exact: true,
      })
    ).toBeVisible();

    await expectNoHorizontalOverflow(page);

    await page.setViewportSize(TABLET);

    await expectNoHorizontalOverflow(page);

    await page.setViewportSize(DESKTOP);

    await expectNoHorizontalOverflow(page);
  });

  // TEST 9
  test("displays manager-specific dashboard and navigation", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(DESKTOP);

    const { organization } =
      await setupTaskWorkspace(request);

    const manager = await createRoleUser(
      request,
      organization.id,
      "MANAGER"
    );

    await loginAs(
      page,
      manager.email,
      manager.password
    );

    await expect(
      page.getByRole("heading", {
        name: "Project Management Overview",
        exact: true,
      })
    ).toBeVisible();

    const navigation = mainNavigation(page);

    await expect(
      navigation.getByRole("link", {
        name: "Manage Tasks",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Administration",
        exact: true,
      })
    ).toHaveCount(0);

    await navigation
      .getByRole("link", {
        name: "Manage Tasks",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(
      /\/tasks$/
    );

    await expect(
      page.getByRole("heading", {
        name: "Task Management",
        exact: true,
      })
    ).toBeVisible();
  });

  // TEST 10
  test("displays member-specific navigation and assigned task view", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(DESKTOP);

    const { organization } =
      await setupTaskWorkspace(request);

    const member = await createRoleUser(
      request,
      organization.id,
      "MEMBER"
    );

    await loginAs(
      page,
      member.email,
      member.password
    );

    await expect(
      page.getByRole("heading", {
        name: "My Work Overview",
        exact: true,
      })
    ).toBeVisible();

    const navigation = mainNavigation(page);

    const myTasksLink =
      navigation.getByRole("link", {
        name: "My Tasks",
        exact: true,
      });

    await expect(myTasksLink).toBeVisible();

    await expect(
      myTasksLink
    ).toHaveAttribute(
      "href",
      "/tasks?assignment=MINE"
    );

    await expect(
      navigation.getByRole("link", {
        name: "Manage Tasks",
        exact: true,
      })
    ).toHaveCount(0);

    await expect(
      navigation.getByRole("link", {
        name: "Administration",
        exact: true,
      })
    ).toHaveCount(0);

    await myTasksLink.click();

    await expect(page).toHaveURL(
      /\/tasks\?assignment=MINE$/
    );

    await expect(
      page.getByRole("heading", {
        name: "My Tasks",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      myTasksLink
    ).toHaveAttribute("aria-current", "page");
  });

  // TEST 11
  test("displays auditor-specific read-only navigation", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(DESKTOP);

    const { organization } =
      await setupTaskWorkspace(request);

    const auditor = await createRoleUser(
      request,
      organization.id,
      "AUDITOR"
    );

    await loginAs(
      page,
      auditor.email,
      auditor.password
    );

    await expect(
      page.getByRole("heading", {
        name: "Audit Overview",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByText(
        "Read-only workspace",
        { exact: true }
      )
    ).toBeVisible();

    const navigation = mainNavigation(page);

    await expect(
      navigation.getByRole("link", {
        name: "Tasks (Read Only)",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      navigation.getByRole("link", {
        name: "Manage Tasks",
        exact: true,
      })
    ).toHaveCount(0);

    await expect(
      navigation.getByRole("link", {
        name: "Administration",
        exact: true,
      })
    ).toHaveCount(0);

    await navigation
      .getByRole("link", {
        name: "Tasks (Read Only)",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(
      /\/tasks$/
    );

    await expect(
      page.getByRole("heading", {
        name: "Task Management",
        exact: true,
      })
    ).toBeVisible();
  });

  // TEST 12
  test("supports authentication on a mobile viewport", async ({
    page,
    request,
  }) => {
    await page.setViewportSize(MOBILE);

    const user =
      await registerTestUser(request);

    await page.goto("/login");

    await expect(
      page.getByRole("heading", {
        name: "Welcome back",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByLabel("Email address")
    ).toBeVisible();

    await expect(
      page.getByLabel("Password", {
        exact: true,
      })
    ).toBeVisible();

    const signInButton =
      page.getByRole("button", {
        name: "Sign in",
        exact: true,
      });

    await expect(signInButton).toBeEnabled();

    await expectNoHorizontalOverflow(page);

    await page
      .getByLabel("Email address")
      .fill(user.email);

    await page
      .getByLabel("Password", {
        exact: true,
      })
      .fill(user.password);

    await signInButton.click();

    await expect(page).toHaveURL(
      /\/dashboard$/
    );

    await expect(
      page.getByRole("heading", {
        name: "Welcome to WorkSphere",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      mobileMenuButton(page)
    ).toBeVisible();

    await expectNoHorizontalOverflow(page);
  });
});