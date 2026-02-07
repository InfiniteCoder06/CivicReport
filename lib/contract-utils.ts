import { ethers } from 'ethers'
import { CIVIC_ISSUES_ABI, CONTRACT_ADDRESSES } from './contract'

export async function submitIssueToContract(
    provider: ethers.BrowserProvider,
    signer: ethers.Signer,
    location: string,
    description: string,
    imageHash: string,
    chainId: number
): Promise<ethers.ContractTransactionReceipt> {
    try {
        let contractAddress: string
        switch (chainId) {
            case 1:
                contractAddress = CONTRACT_ADDRESSES.mainnet
                break
            case 137:
                contractAddress = CONTRACT_ADDRESSES.polygon
                break
            case 11155111:
                contractAddress = CONTRACT_ADDRESSES.sepolia
                break
            default:
                throw new Error(`Unsupported chain ID: ${chainId}`)
        }

        if (contractAddress === '0x0000000000000000000000000000000000000000') {
            throw new Error('Contract not deployed on this network')
        }

        const contract = new ethers.Contract(
            contractAddress,
            CIVIC_ISSUES_ABI,
            signer
        )

        const tx = await contract.reportIssue(location, description, imageHash)

        const receipt = await tx.wait()

        return receipt
    } catch (error) {
        console.error('Error submitting issue to contract:', error)
        throw error
    }
}

export async function getIssueFromContract(
    provider: ethers.BrowserProvider,
    issueId: number,
    chainId: number
): Promise<{
    id: number
    reporter: string
    location: string
    description: string
    imageHash: string
    status: string
    timestamp: number
}> {
    try {
        let contractAddress: string
        switch (chainId) {
            case 1:
                contractAddress = CONTRACT_ADDRESSES.mainnet
                break
            case 137:
                contractAddress = CONTRACT_ADDRESSES.polygon
                break
            case 11155111:
                contractAddress = CONTRACT_ADDRESSES.sepolia
                break
            default:
                throw new Error(`Unsupported chain ID: ${chainId}`)
        }

        const contract = new ethers.Contract(
            contractAddress,
            CIVIC_ISSUES_ABI,
            provider
        )

        const issue = await contract.getIssue(issueId)

        return {
            id: Number(issue[0]),
            reporter: issue[1],
            location: issue[2],
            description: issue[3],
            imageHash: issue[4],
            status: issue[5],
            timestamp: Number(issue[6]),
        }
    } catch (error) {
        console.error('Error getting issue from contract:', error)
        throw error
    }
}

export async function getIssueCount(
    provider: ethers.BrowserProvider,
    chainId: number
): Promise<number> {
    try {
        let contractAddress: string
        switch (chainId) {
            case 1:
                contractAddress = CONTRACT_ADDRESSES.mainnet
                break
            case 137:
                contractAddress = CONTRACT_ADDRESSES.polygon
                break
            case 11155111:
                contractAddress = CONTRACT_ADDRESSES.sepolia
                break
            default:
                throw new Error(`Unsupported chain ID: ${chainId}`)
        }

        const contract = new ethers.Contract(
            contractAddress,
            CIVIC_ISSUES_ABI,
            provider
        )

        const count = await contract.issueCount()
        return Number(count)
    } catch (error) {
        console.error('Error getting issue count:', error)
        throw error
    }
}

export async function reportIssueFullWorkflow(
    imageFile: File,
    location: string,
    description: string,
    reporter: string,
    provider: ethers.BrowserProvider,
    signer: ethers.Signer,
    chainId: number
): Promise<{
    imageHash: string
    metadataHash: string
    txReceipt: ethers.ContractTransactionReceipt
    issueId?: number
}> {
    try {
        const formData = new FormData()
        formData.append('file', imageFile)
        formData.append('location', location)
        formData.append('description', description)
        formData.append('reporter', reporter)

        const uploadResponse = await fetch('/api/upload-to-ipfs', {
            method: 'POST',
            body: formData,
        })

        if (!uploadResponse.ok) {
            throw new Error('Failed to upload to IPFS')
        }

        const { imageHash, metadataHash } = await uploadResponse.json()

        const txReceipt = await submitIssueToContract(
            provider,
            signer,
            location,
            description,
            imageHash,
            chainId
        )

        let issueId: number | undefined
        if (txReceipt && txReceipt.logs) {
            const contract = new ethers.Contract(
                txReceipt.to!,
                CIVIC_ISSUES_ABI,
                provider
            )

            for (const log of txReceipt.logs) {
                try {
                    const parsed = contract.interface.parseLog({
                        topics: [...log.topics],
                        data: log.data,
                    })
                    if (parsed && parsed.name === 'IssueReported') {
                        issueId = Number(parsed.args[0])
                        break
                    }
                } catch (e) {

                }
            }
        }

        return {
            imageHash,
            metadataHash,
            txReceipt,
            issueId,
        }
    } catch (error) {
        console.error('Error in full workflow:', error)
        throw error
    }
}
