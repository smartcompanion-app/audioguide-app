class MenuComponent {
  get menu() {
    return $('ion-menu');
  }

  get menuLabels() {
    return $$('ion-menu ion-label');
  }

  get menuItems() {
    return $$('ion-menu ion-item');
  }

  async waitForMenuVisible() {
    await this.menu.waitForExist({ timeout: 15000 });
  }

  async open() {
    await browser.execute(() => (document.querySelector('ion-menu') as any).open());
    await this.menu.waitForDisplayed({ timeout: 5000 });
  }

  async getMenuItemLabel(index: number, notExpected?: string): Promise<string> {
    await this.open();
    await browser.waitUntil(
      async () => {
        const labels = await this.menuLabels;
        if (!labels[index]) return false;
        const text = await browser.execute((el: Element) => el.textContent || '', labels[index] as any);
        const trimmed = text.trim();
        if (trimmed.startsWith('menu-')) return false;
        if (notExpected && trimmed === notExpected) return false;
        return true;
      },
      { timeout: 15000, timeoutMsg: 'Menu label translation not loaded' },
    );
    const labels = await this.menuLabels;
    const text = await browser.execute((el: Element) => el.textContent || '', labels[index] as any);
    return text.trim();
  }

  async getLabels(): Promise<string[]> {
    return browser.execute(() => Array.from(document.querySelectorAll('ion-menu ion-label')).map(el => (el.textContent || '').trim()));
  }

  async expectLabels(expected: string[]) {
    await this.waitForMenuVisible();
    await browser.waitUntil(async () => JSON.stringify(await this.getLabels()) === JSON.stringify(expected), { timeout: 5000 }).catch(() => undefined);
    expect(await this.getLabels()).toEqual(expected);
  }

  // the items after the first two depend on the data (map, languages, share), so they are
  // found by their icon rather than by their position
  itemWithIcon(icon: string) {
    return $(`ion-menu ion-item:has(ion-icon[name="${icon}"])`);
  }

  async getLabelOfItemWithIcon(icon: string): Promise<string> {
    await this.open();
    const item = await this.itemWithIcon(icon);
    await item.waitForExist({ timeout: 15000, timeoutMsg: `Menu item with the icon ${icon} did not appear` });
    await browser.waitUntil(async () => !(await item.getText()).trim().startsWith('menu-'), {
      timeout: 10000,
      timeoutMsg: `Label of the menu item with the icon ${icon} not loaded`,
    });
    return (await item.getText()).trim();
  }

  async clickItemWithIcon(icon: string) {
    await this.getLabelOfItemWithIcon(icon);
    await (await this.itemWithIcon(icon)).click();
    await browser.pause(500);
  }

  async clickMenuItem(index: number) {
    await this.open();
    const items = await this.menuItems;
    await items[index].click();
    await browser.pause(500);
  }

  async clickOverview() {
    await this.clickMenuItem(0);
  }

  async clickSelection() {
    await this.clickMenuItem(1);
  }

  async clickLanguage() {
    await this.clickItemWithIcon('chatbubbles');
  }

  async clickMap() {
    await this.clickItemWithIcon('map');
  }

  async clickShare() {
    await this.getLabelOfItemWithIcon('share-social-outline');
    await (await this.itemWithIcon('share-social-outline')).click();
    await browser.pause(300);
  }
}

export default new MenuComponent();
