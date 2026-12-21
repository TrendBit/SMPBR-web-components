import objectHash from "object-hash";
import { Reconciler, type ReconcilerResult } from "./smartSignal";

export type ReconcilerElementID = string;


export class ArrayReconciler<U> extends Reconciler<U[]>{
    protected hashes: Record<ReconcilerElementID, {hash: string, val: U}> = {};
    protected order: ReconcilerElementID[] = [];
    protected getID: (element: U) => ReconcilerElementID;

    constructor(getID: (element: U) => ReconcilerElementID) {
        super();
        this.getID = getID
    }

    protected hashElement(value: U): string {
        if (typeof value === "object" && value !== null) {
            return objectHash(value);
        }
        return String(value);
    }

    reconcile(newVal: U[]): ReconcilerResult<U[]> {
        let changed = newVal.length !== this.order.length;

        const result: U[] = [];
        const newHashes : typeof this.hashes = {};
        const newOrder : ReconcilerElementID[] = [];

        for (let i = 0; i < newVal.length; i++) {
            const val = newVal[i];
            const id = this.getID(val);
            const last = this.hashes[id];
            const newHash = this.hashElement(val);

            if (last === undefined) {
                changed = true;
                newHashes[id] = {
                    hash: newHash,
                    val: val
                };
                result.push(val);
            } else if (last.hash !== newHash) {
                changed = true;
                newHashes[id] = {
                    hash: newHash,
                    val: val
                };
                result.push(val);
            } else {
                newHashes[id] = last;
                result.push(last.val);
            }

            if (this.order[i] !== id) {
                changed = true;
            }
            newOrder.push(id);
        }

        if (changed) {
            this.hashes = newHashes;
            this.order = newOrder;
            return {
                changed: true,
                value: result
            };
        }

        return {
            changed: false
        };
    }
}


type RecordReconcilerU<U> = Record<ReconcilerElementID, U>;

export class RecordReconciler<U extends object> extends Reconciler<RecordReconcilerU<U> | undefined>{
    protected hashes: Record<ReconcilerElementID, {hash: string, val: U}> = {};

    constructor() {
        super();
    }

    addElement(value: U, valueHash: string, valueID: ReconcilerElementID, result: RecordReconcilerU<U>, newHashes: typeof this.hashes) {
        result[valueID] = value

        newHashes[valueID] = {
            hash: valueHash,
            val: value
        }
    }
    
    reconcile(newVal: RecordReconcilerU<U>): ReconcilerResult<RecordReconcilerU<U>> {
        let changed = false;
        let checked = false;

        if (newVal === undefined) {
            return {
                changed: true,
                value: newVal
            }
        }

        const result: RecordReconcilerU<U> = {};
        const newHashes : typeof this.hashes = {}

        for (let id in newVal) {
            checked = true;
            
            const val = newVal[id]
            const last = this.hashes[id];
            const newHash = objectHash(val);

            if (last === undefined) {
                this.addElement(
                    val,
                    newHash,
                    id,
                    result,
                    newHashes
                )
                changed = true;
            } else {
                if (last.hash !== newHash) {
                    this.addElement(
                        val,
                        newHash,
                        id,
                        result,
                        newHashes
                    )
                    changed = true
                } else {
                    this.addElement(
                        last.val,
                        last.hash,
                        id,
                        result,
                        newHashes
                    )
                }
            }
        }
        
        if (changed || !checked) {
            this.hashes = newHashes
            return {
                changed: true,
                value: result
            }
        } else {
            return {
                changed: false,
            }
        }
    }
}
