import { Component, State, h } from '@stencil/core';
import { Share } from '@capacitor/share';
import { serviceFacade } from '../../services';

@Component({
  tag: 'app-root',
  styleUrl: 'app-root.css',
})
export class AppRoot {
  @State() translationMenuOverview = serviceFacade.__('menu-overview');
  @State() translationMenuSelection = serviceFacade.__('menu-selection');
  @State() translationMenuMap = serviceFacade.__('menu-map');
  @State() translationMenuLanguage = serviceFacade.__('menu-language');
  @State() translationMenuShareApp = serviceFacade.__('menu-share-app');
  @State() requireLanguageSelection = false;
  @State() requireShareLink = false;
  @State() requireMap = false;

  async componentDidLoad() {
    // update menu items on every route change: after loading, the app may land on
    // a pending deep link (e.g. /stations/3) instead of /stations/default, and a
    // language change reloads the data before navigating on
    serviceFacade.getRoutingService().addRouteChangeListener('/*', () => {
      this.update();
    });
    this.update();
  }

  update() {
    this.translationMenuOverview = serviceFacade.__('menu-overview');
    this.translationMenuSelection = serviceFacade.__('menu-selection');
    this.translationMenuMap = serviceFacade.__('menu-map');
    this.translationMenuLanguage = serviceFacade.__('menu-language');
    this.translationMenuShareApp = serviceFacade.__('menu-share-app');

    this.requireLanguageSelection = serviceFacade.getLanguageService().getLanguages().length > 1;

    // the map menu item only shows when the data has a map
    serviceFacade
      .getMapService()
      .getMap()
      .then(map => {
        this.requireMap = map != null;
      });

    Share.canShare().then(result => {
      this.requireShareLink = result.value && serviceFacade.getShareService().hasShare();
    });
  }

  async navigate(route: string) {
    await serviceFacade.getMenuService().close();

    // ignore if navigation goes to stations/default and we are already on stations page
    if (!(route == 'stations/default' && /#\/stations\/.+/.exec(window.location.hash))) {
      await serviceFacade.getRoutingService().replace(`/${route}`);
    }
  }

  async shareApp() {
    await serviceFacade.getMenuService().close();
    await Share.share({
      title: this.translationMenuShareApp,
      url: serviceFacade.getShareService().getShare(),
      dialogTitle: this.translationMenuShareApp,
    });
  }

  render() {
    return (
      <ion-app>
        <ion-router useHash={true}>
          <ion-route
            url="/"
            component="sc-page-loading"
            componentProps={{
              facade: serviceFacade,
              image: 'assets/logo.png',
              imageDark: 'assets/logo-dark.png',
            }}
          />
          <ion-route url="/language" component="sc-page-language" componentProps={{ facade: serviceFacade }} />
          <ion-route url="/selection" component="sc-page-selection" componentProps={{ facade: serviceFacade }} beforeEnter={() => serviceFacade.canLoadRoute()} />
          <ion-route url="/stations/:stationId" component="sc-page-stations" componentProps={{ facade: serviceFacade }} beforeEnter={() => serviceFacade.canLoadRoute()} />
          <ion-route
            url="/pin"
            component="sc-page-pin"
            componentProps={{ facade: serviceFacade }}
            beforeEnter={() => serviceFacade.getLanguageService().hasLanguage() || { redirect: '/' }}
          />
          <ion-route url="/map" component="sc-page-map" componentProps={{ facade: serviceFacade }} beforeEnter={() => serviceFacade.canLoadRoute()} />
          <ion-route url="/error" component="sc-page-error" componentProps={{ facade: serviceFacade }} />
        </ion-router>

        <ion-split-pane when="md" content-id="main">
          <ion-menu contentId="main">
            <ion-content>
              <img id="main-menu-image-light" src="assets/logo.png"></img>
              <img id="main-menu-image-dark" src="assets/logo-dark.png"></img>
              <ion-list lines="full">
                <ion-item onClick={() => this.navigate('stations/default')}>
                  <ion-icon name="list" slot="start"></ion-icon>
                  <ion-label>{this.translationMenuOverview}</ion-label>
                </ion-item>
                <ion-item onClick={() => this.navigate('selection')}>
                  <ion-icon name="keypad" slot="start"></ion-icon>
                  <ion-label>{this.translationMenuSelection}</ion-label>
                </ion-item>
                {this.requireMap && (
                  <ion-item onClick={() => this.navigate('map')}>
                    <ion-icon name="map" slot="start"></ion-icon>
                    <ion-label>{this.translationMenuMap}</ion-label>
                  </ion-item>
                )}
                {this.requireLanguageSelection && (
                  <ion-item onClick={() => this.navigate('language')}>
                    <ion-icon name="chatbubbles" slot="start"></ion-icon>
                    <ion-label>{this.translationMenuLanguage}</ion-label>
                  </ion-item>
                )}
                {this.requireShareLink && (
                  <ion-item onClick={() => this.shareApp()}>
                    <ion-icon name="share-social-outline" slot="start"></ion-icon>
                    <ion-label>{this.translationMenuShareApp}</ion-label>
                  </ion-item>
                )}
              </ion-list>
            </ion-content>
          </ion-menu>
          <ion-router-outlet swipeGesture={false} id="main" />
        </ion-split-pane>
      </ion-app>
    );
  }
}
