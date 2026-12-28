'use strict';

const murmurHash = require('murmurhash-js/murmurhash3_gc');
const UAParser = require('ua-parser-js');
const { detectFonts, fontList } = require('./fonts');
const { version } = require('../package.json');

class ClientJS {
  #browserData;

  constructor() {
    if (typeof document === 'undefined' || typeof navigator === 'undefined') {
      throw new Error('Construct ClientJS in a browser');
    }
    this.#browserData = new UAParser().getResult();
    // Preserve the 0.2.1 hash input for long user agents.
    const ua = navigator.userAgent;
    if (ua && ua.length > 255) this.#browserData.ua = ua.trim().slice(0, 255);
  }

  getSoftwareVersion() {
    return version;
  }

  getBrowserData() {
    return this.#browserData;
  }

  getFingerprint() {
    // Use concatenation semantics for absent values (including undefined).
    const fields = [
      this.#browserData.ua, this.getScreenPrint(), this.getPlugins(), this.getFonts(),
      this.isLocalStorage(), this.isSessionStorage(), this.getTimeZone(), this.getLanguage(),
      this.getSystemLanguage(), this.isCookie(), this.getCanvasPrint(),
    ];
    return murmurHash(fields.map(String).join('|'), 256);
  }

  getCustomFingerprint(...values) {
    // Custom inputs historically include a final separator.
    return murmurHash(values.map(value => value + '|').join(''), 256);
  }

  getUserAgent() {
    return this.#browserData.ua;
  }

  getUserAgentLowerCase() {
    return this.#browserData.ua.toLowerCase();
  }

  getBrowser() {
    return this.#browserData.browser.name;
  }

  getBrowserVersion() {
    return this.#browserData.browser.version;
  }

  getBrowserMajorVersion() {
    return this.#browserData.browser.major;
  }

  isIE() {
    return (/IE/i.test(this.#browserData.browser.name));
  }

  isChrome() {
    return (/Chrome/i.test(this.#browserData.browser.name));
  }

  isFirefox() {
    return (/Firefox/i.test(this.#browserData.browser.name));
  }

  isSafari() {
    return (/Safari/i.test(this.#browserData.browser.name));
  }

  isMobileSafari() {
    return (/Mobile\sSafari/i.test(this.#browserData.browser.name));
  }

  isOpera() {
    return (/Opera/i.test(this.#browserData.browser.name));
  }

  getEngine() {
    return this.#browserData.engine.name;
  }

  getEngineVersion() {
    return this.#browserData.engine.version;
  }

  getOS() {
    return this.#browserData.os.name;
  }

  getOSVersion() {
    return this.#browserData.os.version;
  }

  isWindows() {
    return (/Windows/i.test(this.#browserData.os.name));
  }

  isMac() {
    return (/Mac/i.test(this.#browserData.os.name));
  }

  isLinux() {
    return (/Linux/i.test(this.#browserData.os.name));
  }

  isUbuntu() {
    return (/Ubuntu/i.test(this.#browserData.os.name));
  }

  isSolaris() {
    return (/Solaris/i.test(this.#browserData.os.name));
  }

  getDevice() {
    return this.#browserData.device.model;
  }

  getDeviceType() {
    return this.#browserData.device.type;
  }

  getDeviceVendor() {
    return this.#browserData.device.vendor;
  }

  getCPU() {
    return this.#browserData.cpu.architecture;
  }

  isMobile() {
    // detectmobilebrowsers.com JavaScript Mobile Detection Script
    const dataString = this.#browserData.ua || navigator.vendor || window.opera || '';
    // eslint-disable-next-line no-useless-escape
    return (/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows (ce|phone)|xda|xiino/i.test(dataString) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(dataString.slice(0, 4)));
  }

  isMobileMajor() {
    return (this.isMobileAndroid() || this.isMobileBlackBerry() || this.isMobileIOS() || this.isMobileOpera() || this.isMobileWindows());
  }

  isMobileAndroid() {
    return /Android/i.test(this.#browserData.ua);
  }

  isMobileOpera() {
    return /Opera Mini/i.test(this.#browserData.ua);
  }

  isMobileWindows() {
    return /IEMobile/i.test(this.#browserData.ua);
  }

  isMobileBlackBerry() {
    return /BlackBerry/i.test(this.#browserData.ua);
  }

  isMobileIOS() {
    return /iPhone|iPad|iPod/i.test(this.#browserData.ua);
  }

  isIphone() {
    return /iPhone/i.test(this.#browserData.ua);
  }

  isIpad() {
    return /iPad/i.test(this.#browserData.ua);
  }

  isIpod() {
    return /iPod/i.test(this.#browserData.ua);
  }

  getScreenPrint() {
    return "Current Resolution: " + this.getCurrentResolution() + ", Available Resolution: " + this.getAvailableResolution() + ", Color Depth: " + this.getColorDepth() + ", Device XDPI: " + this.getDeviceXDPI() + ", Device YDPI: " + this.getDeviceYDPI();
  }

  getColorDepth() {
    return screen.colorDepth;
  }

  getCurrentResolution() {
    return screen.width + "x" + screen.height;
  }

  getAvailableResolution() {
    return screen.availWidth + "x" + screen.availHeight;
  }

  getDeviceXDPI() {
    return screen.deviceXDPI;
  }

  getDeviceYDPI() {
    return screen.deviceYDPI;
  }

  getPlugins() {
    return Array.from(navigator.plugins || [], plugin => plugin.name).join(', ');
  }

  isMimeTypes() {
    return !!navigator.mimeTypes?.length;
  }

  getMimeTypes() {
    return Array.from(navigator.mimeTypes || [], type => type.description).join(', ');
  }

  isFont(font) {
    return detectFonts([font])[0];
  }

  getFonts() {
    const detected = detectFonts(fontList);
    // The original format includes a trailing separator unless the final font matches.
    return fontList.map((name, i) => detected[i] ? name + (i === fontList.length - 1 ? '' : ', ') : '').join('');
  }

  isLocalStorage() {
    try {
      return !!globalThis.localStorage;
    } catch {
      return false;
    }
  }

  isSessionStorage() {
    try {
      return !!globalThis.sessionStorage;
    } catch {
      return false;
    }
  }

  isCookie() {
    return navigator.cookieEnabled;
  }

  getTimeZone() {
    const offset = -new Date().getTimezoneOffset();
    const hours = Math.floor(Math.abs(offset) / 60);
    const minutes = Math.abs(offset) % 60;
    const sign = offset < 0 ? '-' : '+';
    return sign + String(hours).padStart(2, '0') + (minutes ? ':' + String(minutes).padStart(2, '0') : '');
  }

  getLanguage() {
    return navigator.language;
  }

  getSystemLanguage() {
    return navigator.systemLanguage || window.navigator.language;
  }

  isCanvas() {
    try {
      return !!document.createElement('canvas').getContext('2d');
    } catch {
      return false;
    }
  }

  getCanvasPrint() {
    const canvas = document.createElement('canvas');

    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';
      // https://www.browserleaks.com/canvas#how-does-it-work
      // Text with lowercase/uppercase/punctuation symbols
      const txt = 'ClientJS,org <canvas> 1.0';
      ctx.textBaseline = "top";
      // The most common type
      ctx.font = "14px 'Arial'";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#f60";
      ctx.fillRect(125, 1, 62, 20);
      // Some tricks for color mixing to increase the difference in rendering
      ctx.fillStyle = "#069";
      ctx.fillText(txt, 2, 15);
      ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
      ctx.fillText(txt, 4, 17);
      return canvas.toDataURL();
    } catch {
      // Restricted frames can also deny export after drawing succeeds.
      return '';
    }
  }
}

exports.ClientJS = ClientJS;
