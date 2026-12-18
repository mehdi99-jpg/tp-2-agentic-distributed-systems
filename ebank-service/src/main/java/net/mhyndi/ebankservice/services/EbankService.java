package net.mhyndi.ebankservice.services;

import net.mhyndi.ebankservice.entities.BankAccount;
import net.mhyndi.ebankservice.feign.CustomerRestClient;
import net.mhyndi.ebankservice.model.Customer;
import net.mhyndi.ebankservice.repository.BankAccountRepository;
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
public class EbankService {
    private BankAccountRepository accountRepository;
    private CustomerRestClient customerRestClient;

    public EbankService(BankAccountRepository accountRepository, CustomerRestClient customerRestClient) {
        this.accountRepository = accountRepository;
        this.customerRestClient = customerRestClient;
    }

    @McpTool(description = "Get all bank accounts")
    public List<BankAccount> getAllBankAccounts() {
        return accountRepository.findAll();
    }

    @McpTool(description = "Get a bank account by id along with its customer details")
    public BankAccount getBankAccountById(@McpToolParam(description = "The bank account id") String id) {
        BankAccount bankAccount = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        bankAccount.setCustomer(customerRestClient.getCustomerById(bankAccount.getCustomerId()));
        return bankAccount;
    }

    @McpTool(description = "Create and save a new bank account for an existing customer")
    public BankAccount save(
            @McpToolParam(description = "The bank account to save (provide balance, type such as CURRENT-ACCOUNT or SAVING-ACCOUNT, and customerId; id and createdAt are auto-generated)") BankAccount bankAccount) {
        try {
            Customer customer = customerRestClient.getCustomerById(bankAccount.getCustomerId());
            if (customer == null) {
                throw new RuntimeException("Customer not found: " + bankAccount.getCustomerId());
            }
            bankAccount.setId(UUID.randomUUID().toString());
            bankAccount.setCreatedAt(new Date());
            bankAccount.setCustomer(customer);
            return accountRepository.save(bankAccount);
        } catch (Exception e) {
            throw new RuntimeException("Unable to save bank account: " + e.getMessage());
        }
    }
}
