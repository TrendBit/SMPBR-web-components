import {
    createContext,
    createSignal,
    Show,
    useContext,
    type JSXElement,
} from "solid-js";
import { Mutex } from "../other/objects/mutex";
import styles from "./ModalWindow.module.css";
import { Button } from "../Button/Button";
import { DeferredPromise } from "../other/objects/deferredPromise";

interface ModalWindowProps {
    content: ()=>JSXElement;
    closeCallback: () => Promise<void>;
    showClose: boolean,
    closeButtonFloating: boolean
    closeButtonContent?: ()=>JSXElement
}

function ModalWindow(props: ModalWindowProps) {
    return (
        <div class={styles.background}>
            <div class={styles.container}>
                <Show when={props.showClose}>
                    <div classList={{
                        [styles.header]: true,
                        [styles.floating_close]: props.closeButtonFloating
                    }}>
                        <div>

                        </div>
                        <Button class={styles.close_button} flat={true} tooltip="close this window" actionName="Close window" callback={props.closeCallback}>
                            {props.closeButtonContent?.()??"X"}
                        </Button>
                    </div>
                </Show>
                <div class={styles.content}>
                    {props.content()}
                </div>
            </div>
        </div>
    );
}

interface ModalWindowOptions {
    floatingClose?: boolean,
    showCloseButton?: boolean
}

interface ModalWindowProviderProps {
    children: JSXElement;
    closeButtonContent?: ()=>JSXElement
}

export type ModalWindowContextValue = {
    popup: (content: ()=>JSXElement, options?: ModalWindowOptions) => Promise<void>;
    close: () => Promise<void>;
    closeButton: {get: ()=>boolean, set: (state: boolean) => void;}
};

const ModalWindowContext = createContext<ModalWindowContextValue>();

export function ModalWindowProvider(props: ModalWindowProviderProps) {
    const [windowContent, setWindowContent] = createSignal<(()=>JSXElement )| undefined>(undefined);
    const [showClose, setShowClose] = createSignal<boolean>(true);
    const [floatingClose, setFloatingClose] = createSignal<boolean>(false);
    let accessMutex = new Mutex();
    let unlockCallback: (() => void) | undefined = undefined

    let closedPromise : undefined | DeferredPromise = undefined

    async function close() {
        if (unlockCallback) {
            setWindowContent(undefined);

            closedPromise?.resolve()
            closedPromise = undefined

            unlockCallback()
        }
    }

    async function popup(content: (() => JSXElement), options?: ModalWindowOptions) {
        const showClose = options?.showCloseButton ?? true
        const floatingClose = options?.floatingClose ?? false
        
        console.debug("waiting to show modal window");
        unlockCallback = await accessMutex.lock();
        console.debug("showing modal window");

        // wrap so the function is stored as a value, not treated as an updater
        setShowClose(showClose)
        setFloatingClose(floatingClose)
        setWindowContent(() => content);
        closedPromise = new DeferredPromise()

        await closedPromise.promise
    }

    return (
        <ModalWindowContext.Provider
            value={{
                popup: popup,
                close: close,
                closeButton: {
                    set: setShowClose,
                    get: showClose
                }
            }}
        >
            <Show when={windowContent() !== undefined}>
                <ModalWindow
                    closeCallback={close}
                    content={windowContent() as () => JSXElement}
                    showClose={showClose()}
                    closeButtonFloating={floatingClose()}
                    closeButtonContent={props.closeButtonContent}
                ></ModalWindow>
            </Show>
            {props.children}
        </ModalWindowContext.Provider>
    );
}

export function useModalWindow() {
    const result = useContext(ModalWindowContext);
    if (result === undefined) {
        throw Error("Modal window context required")
    }
    return result;
}
