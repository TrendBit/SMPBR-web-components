export function getCountdownArray(length : number){
    let result = [];
    for (let i = 0; i < length; i++) {
        result.push(i);
    }
    return result;
}

export function getEmptyDatasets(qantity : number){
    let result = [];
    for (let i = 0; i < qantity; i++) {
        result.push({
            data: [],
            cubicInterpolationMode: 'monotone',
        })
    }
    return result;
}

// adding additionalHeaders will cause this to not work on RestApi endpoints
export async function fetchDataAsJson(urlIn : string,additionalHeaders = {}, setMethod="GET") {
    const url = "http://" + window.location.hostname + urlIn;
    const response = await fetch(url,
                            {
                                method: setMethod,
                                headers: {
                                    'Content-Type': 'text/plain', //it has to be plain text else it will send a complex request with an additional OPTIONS request
                                    ...additionalHeaders
                                },
                                signal: AbortSignal.timeout( 10000 )
                            }
                        );
    //console.log(response);
    if(response.status != 200){
        let err = Error("server responded with code: "+response.status);
        //err.response = response;
        throw err;
    }
    return response.json()
}

export async function fetchData(urlIn : string,additionalHeaders = {}, setMethod="GET") {
    const url = "http://" + window.location.hostname + urlIn;


    const response = await fetch(url,
                            {
                                method: setMethod,
                                headers: {
                                    'Content-Type': 'text/plain', //it has to be plain text else it will send a complex request with an additional OPTIONS request
                                    ...additionalHeaders
                                }
                            }
                        );
    //console.log(response);
    return response

}

export async function sendData(urlIn : string, data : string,additionalHeaders = {}, setMethod="POST") {
    const url = "http://" + window.location.hostname + urlIn;

    console.debug("sending to ",url,": ",data);
    const response = await fetch(url, {
        "credentials": "omit",
        "headers": {
            "Accept": "application/json",
            "Accept-Language": "cs,sk;q=0.8,en-US;q=0.5,en;q=0.3",
            "Content-Type": "application/json",
            ...additionalHeaders
        },
        "body": data,
        "method": setMethod,
        "mode": "cors",
        signal: AbortSignal.timeout( 10000 )
    });
    return response;
}

export async function streamToString(readableStream : ReadableStream) {
    const reader = readableStream.getReader();
    const decoder = new TextDecoder();
    let result = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        result += decoder.decode(value, { stream: true });
    }

    result += decoder.decode();
    return result;
}


export function mapRangeToRange(number : number, inMin : number,inMax : number, outMin : number,outMax : number){
    return ((number - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}


export function formatTime(formatString : string,timestamp =new Date(), useUTCtime = false){
    let seconds;
    let minutes;
    let hours;
    let date;
    let day;
    let month;
    let year;
    if(useUTCtime){
        seconds = timestamp.getSeconds()
        minutes = timestamp.getMinutes()
        hours   = timestamp.getHours()
        date    = timestamp.getDate()
        day     = timestamp.getDay()
        month   = timestamp.getMonth()+1
        year    = timestamp.getFullYear()
    }else{
        seconds = timestamp.getUTCSeconds()
        minutes = timestamp.getUTCMinutes()
        hours   = timestamp.getUTCHours()
        date    = timestamp.getUTCDate()
        day     = timestamp.getUTCDay()
        month   = timestamp.getUTCMonth()+1
        year    = timestamp.getUTCFullYear()
    }


    formatString = formatString.replaceAll("ss",seconds.toString())
    formatString = formatString.replaceAll("mm",minutes.toString())
    formatString = formatString.replaceAll("hh",hours.toString())
    formatString = formatString.replaceAll("dd",date.toString())
    formatString = formatString.replaceAll("wd",day.toString())
    formatString = formatString.replaceAll("mo",month.toString())
    formatString = formatString.replaceAll("yy",(year%100).toString())
    formatString = formatString.replaceAll("yyyy",year.toString())

    formatString = formatString.replaceAll("SS",((seconds<10)?"0"+seconds:seconds).toString());
    formatString = formatString.replaceAll("MM",((minutes<10)?"0"+minutes:minutes).toString());
    formatString = formatString.replaceAll("HH",((hours<10)?"0"+hours:hours).toString());

    return formatString;
}

export function downloadStringAsFile(content : string, filename : string, contentType = 'application/json') {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;

    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

export function downloadCanvas(canvasElement : HTMLCanvasElement, filename = 'image.png') {
    const dataUrl = canvasElement.toDataURL('image/png');

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}


export function sleep(ms : number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


export function isObject(target : any){
    // Source - https://stackoverflow.com/a/8511350
    // Posted by Chuck, modified by community. See post 'Timeline' for change history
    // Retrieved 2026-02-06, License - CC BY-SA 4.0

    return typeof target === 'object' && !Array.isArray(target) && target !== null
}

export function isArray(target : any): target is Array<any>{
    return target && target.constructor === Array
}

export function isNumber(target: any): target is number {
    return typeof target === 'number' && !isNaN(target);
}

export function isBoolean(target: any): target is boolean {
    return typeof target === 'boolean';
}

export function isString(target: any): target is string {
    return typeof target === 'string';
}

// Warning, Date() sometimes adds a lot of missing information.
export function isValidDateTime(target: any): boolean {
    if(isString(target)){
        const date = new Date(target);
        return !isNaN(date.getTime());
    }
    return false;
}

export function isNull(target: any): target is null {
    return target === null;
}

// Warning, this function is quite expensive, as it loops through
// the given options and tries to find a match
export function isStringEnum<T extends readonly string[]>(
  target: unknown,
  options: T
): target is T[number] {
    if (!isString(target)) {
        return false;
    }
    for (let option of options) {
        if (target == option) {
            return true;
        }
    }
    return false;
}


type UnitNames =
    'Y' |
    'M' |
    'D' |
    'h' |
    'm' |
    's' |
    'ms'

let timeUnitName : [number, UnitNames][] = [
    [365 * 24 * 60 * 60 * 1000, 'Y'],
    [30 * 24 * 60 * 60 * 1000, 'M'],
    [24 * 60 * 60 * 1000, 'D'],
    [60 * 60 * 1000, 'h'],
    [60 * 1000, 'm'],
    [1 * 1000, 's'],
    [1, 'ms']
];

let timeUnitNameLong : Record<UnitNames, string> = {
    'Y'   : 'year',
    'M'  : 'month',
    'D'    : 'day',
    'h'   : 'hour',
    'm' : 'minute',
    's': 'second',
    'ms' : 'milisecond'
};
let timeUnitNameLongPlural : Record<UnitNames, string> = {
    'Y'   : 'years',
    'M'  : 'months',
    'D'    : 'days',
    'h'   : 'hours',
    'm' : 'minutes',
    's': 'seconds',
    'ms' : 'miliseconds'
};

// Source - https://stackoverflow.com/q/34002985
// Posted by code-8, modified by community. See post 'Timeline' for change history
// Retrieved 2026-08-10, License - CC BY-SA 3.0
export function timeElapsedString(timeSegment: number, options?: { maxTimeStrings?: number; excludeLabel?: boolean, shortLabels?: true}): string{
    const maxTimeStrings: number = options?.maxTimeStrings ?? 5000
    const excludeLabel: boolean = options?.excludeLabel ?? false
    const shortLabels: boolean = options?.shortLabels ?? false

    if (timeSegment == 0) {
        if (excludeLabel) {
            if (shortLabels) {
                return "0s"
            } else {
                return "0 seconds"
            }
        }
        return "now";
    }

    let label : string = ""

    if (timeSegment < 0) {
        label = "in future"
        timeSegment*=-1
    } else {
        label = "ago"
    }




    let result = "";
    let timeStrings = 0;

    for (let [millis, str] of timeUnitName) {
        let count = Math.floor(timeSegment / millis);
        if (count >= 1){
            result += count.toString()
                + (shortLabels?"":" ")
                + (shortLabels?str:(count > 1 ? timeUnitNameLongPlural[str] : timeUnitNameLong[str]))
                + " "

            timeSegment -= count * millis

            timeStrings ++
            if (timeStrings >= maxTimeStrings) {
                break;
            }
        }
    }

    if (excludeLabel) {
        result.trim()
    } else {
        result += label
    }


    return result;
}


export function max(a: number, b: number) {
    return (a>b)?a:b
}

export function min(a: number, b: number) {
    return (a>b)?b:a
}

export function waitForNextFrame() {
    return new Promise((resolve) => {
        requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
        });
    });
}

export function formatBytes(bytes: number | undefined): string {
    if (bytes == undefined) {
        return "? B"
    }
    if (!Number.isFinite(bytes) || bytes <= 0) {
        return "0 B"
    }
    const units = ["B", "KB", "MB", "GB"]
    let value = bytes
    let unit = 0
    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024
        unit++
    }
    return `${value.toFixed(unit === 0 ? 0 : 2)} ${units[unit]}`
}

// Opens the browser's native color picker by programmatically clicking a temporary
// <input type="color"> and resolves with the picked color, or undefined when cancelled.
// Must be called from a user gesture (e.g. a click handler) or the browser will ignore input.click().
export function pickColor(initialColor = "#000000"): Promise<string | undefined> {
    return new Promise((resolve) => {
        const input = document.createElement("input");
        input.type = "color";
        input.value = initialColor;
        input.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;";
        document.body.appendChild(input);

        const startedAt = Date.now();
        let settled = false;
        let pickerOpened = false;
        let cancelTimer: number | undefined = undefined;

        function finish(result: string | undefined) {
            if (settled) return;
            settled = true;
            if (cancelTimer !== undefined) clearTimeout(cancelTimer);
            input.removeEventListener("change", onChange);
            window.removeEventListener("blur", onBlur);
            window.removeEventListener("focus", onFocus);
            document.removeEventListener("visibilitychange", onVisibilityChange);
            input.remove();
            resolve(result);
        }

        // Some browsers don't fire "change" when the picker is dismissed via Cancel.
        // The native dialog takes focus away, so closing it without a "change" event
        // means the user cancelled. Give "change" a moment to arrive first.
        function scheduleCancelCheck() {
            if (!pickerOpened || settled || cancelTimer !== undefined) return;
            cancelTimer = window.setTimeout(() => finish(undefined), 500);
        }
        function onBlur() {
            pickerOpened = true;
        }
        function onFocus() {
            // Not all browsers blur the window for the picker; a focus event well
            // after the click is good enough evidence that the dialog was open.
            if (!pickerOpened) {
                pickerOpened = Date.now() - startedAt > 250;
            }
            scheduleCancelCheck();
        }
        function onVisibilityChange() {
            if (document.hidden) {
                pickerOpened = true;
            } else {
                scheduleCancelCheck();
            }
        }
        function onChange() {
            finish(input.value);
        }

        input.addEventListener("change", onChange);
        window.addEventListener("blur", onBlur);
        window.addEventListener("focus", onFocus);
        document.addEventListener("visibilitychange", onVisibilityChange);
        input.click();
    });
}